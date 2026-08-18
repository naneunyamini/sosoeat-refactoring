import fs from 'node:fs/promises';

import OpenAI from 'openai';

const { GITHUB_REPOSITORY, GITHUB_TOKEN, OPENAI_API_KEY, PR_NUMBER } = process.env;

const requiredVariables = {
  GITHUB_REPOSITORY,
  GITHUB_TOKEN,
  OPENAI_API_KEY,
  PR_NUMBER,
};

for (const [name, value] of Object.entries(requiredVariables)) {
  if (!value) {
    throw new Error(`${name} 환경변수가 없습니다.`);
  }
}

const [owner, repo] = GITHUB_REPOSITORY.split('/');
const reviewMarker = '<!-- gpt-code-review -->';

const githubRequest = async (path, options = {}) => {
  const response = await fetch(`https://api.github.com${path}`, {
    ...options,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorBody = await response.text();

    throw new Error(`GitHub API 요청 실패: ${response.status} ${errorBody}`);
  }

  return response.json();
};

const getPullRequestFiles = async () => {
  const files = [];
  let page = 1;

  while (true) {
    const currentFiles = await githubRequest(
      `/repos/${owner}/${repo}/pulls/${PR_NUMBER}/files?per_page=100&page=${page}`
    );

    files.push(...currentFiles);

    if (currentFiles.length < 100) {
      break;
    }

    page += 1;
  }

  return files;
};

const createDiffText = (files) =>
  files
    .map(
      (file) => `
## File: ${file.filename}

- Status: ${file.status}
- Additions: ${file.additions}
- Deletions: ${file.deletions}

\`\`\`diff
${file.patch ?? 'Diff를 가져올 수 없는 파일입니다.'}
\`\`\`
`
    )
    .join('\n');

const findExistingReviewComment = async () => {
  const comments = await githubRequest(
    `/repos/${owner}/${repo}/issues/${PR_NUMBER}/comments?per_page=100`
  );

  return comments.find(
    (comment) =>
      comment.user?.login === 'github-actions[bot]' && comment.body?.includes(reviewMarker)
  );
};

const saveReviewComment = async (review) => {
  const commentBody = `${reviewMarker}
## 🤖 GPT 자동 코드 리뷰

${review}

---
_OpenAI API와 GitHub Actions를 통해 생성된 리뷰입니다._
`;

  const existingComment = await findExistingReviewComment();

  if (existingComment) {
    await githubRequest(`/repos/${owner}/${repo}/issues/comments/${existingComment.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        body: commentBody,
      }),
    });

    console.log('기존 GPT 리뷰 댓글을 업데이트했습니다.');
    return;
  }

  await githubRequest(`/repos/${owner}/${repo}/issues/${PR_NUMBER}/comments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      body: commentBody,
    }),
  });

  console.log('새 GPT 리뷰 댓글을 작성했습니다.');
};

const run = async () => {
  const instructions = await fs.readFile('.github/gpt-instructions.md', 'utf8');

  const files = await getPullRequestFiles();

  if (files.length === 0) {
    console.log('리뷰할 변경 파일이 없습니다.');
    return;
  }

  const fullDiff = createDiffText(files);

  // 지나치게 큰 PR로 인한 과도한 API 사용 방지
  const maxDiffLength = 100_000;
  const diff =
    fullDiff.length > maxDiffLength
      ? `${fullDiff.slice(0, maxDiffLength)}
      
Diff가 너무 길어 일부 내용만 전달되었습니다.`
      : fullDiff;

  const openai = new OpenAI({
    apiKey: OPENAI_API_KEY,
  });

  const response = await openai.responses.create({
    model: 'gpt-5.6-luna',
    instructions,
    input: `다음 Pull Request의 코드 변경사항을 한국어로 리뷰해주세요.

${diff}`,
  });

  if (!response.output_text) {
    throw new Error('OpenAI로부터 리뷰 결과를 받지 못했습니다.');
  }

  await saveReviewComment(response.output_text);
};

run().catch((error) => {
  console.error('GPT 코드 리뷰 실행 실패:', error);
  process.exitCode = 1;
});
