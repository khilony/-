"use strict";
const crypto = require("crypto");
const src = '/api/sns/web/v1/homefeed{"cursor_score":"1.7884399749650025E9","num":35,"refresh_type":3,"note_index":63,"unread_begin_note_id":"","unread_end_note_id":"","unread_note_count":0,"category":"homefeed_recommend","search_key":"","need_num":10,"image_formats":["jpg","webp","avif"],"need_filter_image":false}';
const m = crypto.createHash("md5").update(src, "utf8").digest();
// P144: randomU32 = 0x85cd6c08, mask 低字节 = 0x08
for (const mask of [0x08, 0x11, 0x85, 0xcd]) {
  console.log("md5[0:8]^" + mask.toString(16) + ":", Buffer.from(m.subarray(0, 8).map((b) => b ^ mask)).toString("hex"));
}
console.log("P144 digest8:    028517f91222bbc1");
// 也试 md5 后 8 字节
console.log("md5[8:16]:", m.subarray(8).toString("hex"));
