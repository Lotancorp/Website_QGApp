const test = require('node:test');
const assert = require('node:assert/strict');
const videos = require('./product-videos.js');
const youtube = 'https://youtu.be/abcdefghijk';
const drive = 'https://drive.google.com/file/d/abcdefghijklmnop/view?resourcekey=test_key';
test('YouTube forms resolve to one safe embed', () => {
  for (const url of [youtube, 'https://www.youtube.com/watch?v=abcdefghijk&t=3', 'https://www.youtube.com/shorts/abcdefghijk', 'https://www.youtube-nocookie.com/embed/abcdefghijk']) {
    assert.equal(videos.source(url).embed, 'https://www.youtube.com/embed/abcdefghijk?rel=0');
  }
});
test('Drive share and open URLs preserve resource key', () => {
  assert.equal(videos.source(drive).embed, 'https://drive.google.com/file/d/abcdefghijklmnop/preview?resourcekey=test_key');
  assert.equal(videos.source('https://drive.google.com/open?id=abcdefghijklmnop').provider, 'drive');
});
test('mixed list preserves titles and order and deduplicates', () => {
  const list = videos.list({videos: [{title:'Accretia',url:drive},{title:'Bellato',url:youtube}, youtube]});
  assert.equal(list.length, 2);assert.equal(list[0].title, 'Accretia');assert.equal(list[1].provider, 'youtube');
});
test('legacy string and array remain supported; empty list is authoritative', () => {
  assert.equal(videos.list({youtube}).length, 1);
  assert.equal(videos.list({youtube:[youtube,drive]}).length, 2);
  assert.equal(videos.list({videos:[],youtube}).length, 0);
});
test('untrusted or unsupported URLs never become embeds', () => {
  for (const url of ['javascript:alert(1)','http://youtu.be/abcdefghijk','https://youtube.com.evil.test/watch?v=abcdefghijk','https://user@youtube.com/watch?v=abcdefghijk','https://drive.google.com/drive/folders/abcdefghijklmnop','https://example.com/?v=abcdefghijk']) {
    assert.equal(videos.source(url), null);
  }
});
