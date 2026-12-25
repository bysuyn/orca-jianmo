const utf8 = new TextEncoder();
const limit = 64 * 1024 * 1024;
const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const word = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const types = 'http://schemas.openxmlformats.org/package/2006/content-types';
const rels = 'http://schemas.openxmlformats.org/package/2006/relationships';
const office = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument';
export const wordMime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const crcTable = Uint32Array.from({
    length: 256
}, (_, n)=>{
    for(let i = 0; i < 8; i++)n = n >>> 1 ^ (n & 1 ? 0xedb88320 : 0);
    return n >>> 0;
});
export function storeZip(entries) {
    const files = entries.map(([name, data])=>({
            name: utf8.encode(name),
            data
        }));
    const size = files.reduce((n, f)=>n + 76 + 2 * f.name.length + f.data.length, 22);
    if (size > limit) throw new Error('limit');
    const out = new Uint8Array(size);
    const view = new DataView(out.buffer);
    let pos = 0;
    const u16 = (n)=>{
        view.setUint16(pos, n, true);
        pos += 2;
    };
    const u32 = (n)=>{
        view.setUint32(pos, n, true);
        pos += 4;
    };
    const put = (b)=>{
        out.set(b, pos);
        pos += b.length;
    };
    function header(f, crc) {
        u16(20);
        u16(0);
        u16(0);
        u16(0);
        u16(33);
        u32(crc);
        u32(f.data.length);
        u32(f.data.length);
        u16(f.name.length);
        u16(0);
    }
    const directory = files.map((f)=>{
        let crc = 0xffffffff;
        for (const byte of f.data)crc = crc >>> 8 ^ crcTable[(crc ^ byte) & 255];
        crc = (crc ^ 0xffffffff) >>> 0;
        const offset = pos;
        u32(0x04034b50);
        header(f, crc);
        put(f.name);
        put(f.data);
        return {
            f,
            crc,
            offset
        };
    });
    const start = pos;
    for (const { f, crc, offset } of directory){
        u32(0x02014b50);
        u16(20);
        header(f, crc);
        u16(0);
        u16(0);
        u16(0);
        u32(0);
        u32(offset);
        put(f.name);
    }
    const directorySize = pos - start;
    u32(0x06054b50);
    u16(0);
    u16(0);
    u16(files.length);
    u16(files.length);
    u32(directorySize);
    u32(start);
    u16(0);
    return out;
}
export function makeDocx(text) {
    if (/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/u.test(text)) {
        throw new Error('xml');
    }
    const escaped = (s)=>s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const prefix = xml + '<w:document xmlns:w="' + word + '"><w:body>';
    const blocks = [
        prefix
    ];
    let estimate = prefix.length;
    for (const match of text.matchAll(/([^\r\n]*)(?:\r\n|\r|\n|$)/g)){
        const line = match[1];
        const runs = line ? '<w:r><w:t xml:space="preserve">' + escaped(line).replace(/\t/g, '</w:t><w:tab/><w:t xml:space="preserve">') + '</w:t></w:r>' : '';
        const block = '<w:p>' + runs + '</w:p>';
        estimate += block.length;
        if (estimate > limit) throw new Error('limit');
        blocks.push(block);
        if (match[0] === line) break;
    }
    blocks.push('<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>');
    return storeZip([
        [
            '[Content_Types].xml',
            utf8.encode(xml + '<Types xmlns="' + types + '"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')
        ],
        [
            '_rels/.rels',
            utf8.encode(xml + '<Relationships xmlns="' + rels + '"><Relationship Id="r1" Type="' + office + '" Target="word/document.xml"/></Relationships>')
        ],
        [
            'word/document.xml',
            utf8.encode(blocks.join(''))
        ]
    ]);
}
