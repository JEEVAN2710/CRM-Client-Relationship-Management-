const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
    });
}

const dir = 'c:/Users/Jeevan Patil/office projects/CRM/crm-system/crm-frontend/src';

walkDir(dir, function(filePath) {
    if (!filePath.endsWith('.tsx')) return;
    
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;

    // Apply firstName and lastName maxLength=15
    content = content.replace(/(<(?:input|input.*?))(\s+value=\{[^\}]*(?:firstName|lastName|name)[^\}]*\})(.*?>)/gi, (match, p1, p2, p3) => {
        if (!match.includes('maxLength')) {
            return p1 + p2 + ' maxLength={15}' + p3;
        }
        return match;
    });
    
    // In case the binding is in name="..."
    content = content.replace(/(<(?:input|input.*?))(\s+name=["'](?:firstName|lastName|name)["'])(.*?>)/gi, (match, p1, p2, p3) => {
        if (!match.includes('maxLength')) {
            return p1 + p2 + ' maxLength={15}' + p3;
        }
        return match;
    });

    // Apply email maxLength=36
    content = content.replace(/(<(?:input|input.*?))(\s+type=["']email["'])(.*?>)/gi, (match, p1, p2, p3) => {
        if (!match.includes('maxLength')) {
            return p1 + p2 + ' maxLength={36}' + p3;
        }
        return match;
    });
    content = content.replace(/(<(?:input|input.*?))(\s+name=["']email["'])(.*?>)/gi, (match, p1, p2, p3) => {
        if (!match.includes('maxLength')) {
            return p1 + p2 + ' maxLength={36}' + p3;
        }
        return match;
    });

    // Apply password maxLength=16
    content = content.replace(/(<(?:input|input.*?))(\s+type=["']password["'])(.*?>)/gi, (match, p1, p2, p3) => {
        if (!match.includes('maxLength')) {
            return p1 + p2 + ' maxLength={16}' + p3;
        }
        return match;
    });

    // Apply phone exactly 10 digits
    content = content.replace(/(<(?:input|input.*?))(\s+(?:name|type)=["']tel["'])(.*?>)/gi, (match, p1, p2, p3) => {
        let res = p1 + p2;
        if (!match.includes('maxLength')) res += ' maxLength={10}';
        if (!match.includes('pattern')) res += ' pattern="\\\\d{10}" title="Must be exactly 10 digits"';
        return res + p3;
    });
    content = content.replace(/(<(?:input|input.*?))(\s+name=["']phone["'])(.*?>)/gi, (match, p1, p2, p3) => {
        let res = p1 + p2;
        if (!match.includes('maxLength')) res += ' maxLength={10}';
        if (!match.includes('pattern')) res += ' pattern="\\\\d{10}" title="Must be exactly 10 digits"';
        return res + p3;
    });
    content = content.replace(/(<(?:input|input.*?))(\s+value=\{[^\}]*(?:phone)[^\}]*\})(.*?>)/gi, (match, p1, p2, p3) => {
        let res = p1 + p2;
        if (!match.includes('maxLength')) res += ' maxLength={10}';
        if (!match.includes('pattern')) res += ' pattern="\\\\d{10}" title="Must be exactly 10 digits"';
        return res + p3;
    });

    if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log('Updated', filePath);
    }
});
