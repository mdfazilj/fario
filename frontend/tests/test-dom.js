const http = require('http');

http.get('http://localhost:3000/courses/applied-ai-engineering/phase-1-neural-foundations', (res) => {
  let data = '';
  res.on('data', c => data += c);
  res.on('end', () => {
    const htmlWithoutScripts = data.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    console.log('In visible HTML without scripts:', htmlWithoutScripts.includes('Document Chunking'));
    const topicsListMatch = htmlWithoutScripts.match(/<section id="topics-list"[\s\S]*?<\/section>/);
    if (topicsListMatch) {
      console.log('In topics-list section:', topicsListMatch[0].includes('Document Chunking'));
      console.log('In topics-list section has Tokenization:', topicsListMatch[0].includes('Tokenization'));
    }
  });
});
