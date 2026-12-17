import test from 'node:test';
import assert from 'node:assert/strict';

import { safeHtml, plainText } from './richText.ts';

test('formatting tags are kept, attributes are dropped', () => {
    assert.equal(safeHtml('<p class="x" onclick="evil()">مسك <strong>القمر</strong></p>'), '<p>مسك <strong>القمر</strong></p>');
    assert.equal(safeHtml('<ul><li>عود</li><li>ورد</li></ul>'), '<ul><li>عود</li><li>ورد</li></ul>');
    assert.equal(safeHtml('سطر<br/>سطر'), 'سطر<br>سطر');
});

test('anything else goes, with its content for harmless tags and without it for scripts', () => {
    assert.equal(safeHtml('<script>alert(1)</script><p>نص</p>'), '<p>نص</p>');
    assert.equal(safeHtml('<style>p{}</style><p>نص</p>'), '<p>نص</p>');
    assert.equal(safeHtml('<a href="javascript:x">رابط</a>'), 'رابط');
    assert.equal(safeHtml('<img src=x onerror=alert(1)>نص'), 'نص');
    assert.equal(safeHtml('<iframe src="x"></iframe>'), '');
});

test('plain text is escaped, and "no description" counts as none', () => {
    assert.equal(safeHtml('a < b & c'), 'a &lt; b &amp; c');
    assert.equal(safeHtml('no description'), '');
    assert.equal(safeHtml(''), '');
});

test('plainText: the words without tags, for meta descriptions', () => {
    assert.equal(plainText('<p>مسك <strong>القمر</strong></p><ul><li>عود</li></ul>'), 'مسك القمر عود');
});
