import fs from 'node:fs';
fs.mkdirSync('test-results/cloud-post', {recursive: true});
export const gameUrl = process.env.POST_URL || 'http://127.0.0.1:4173/games/cloud-post/';
