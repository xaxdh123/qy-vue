
import { computed } from 'vue'
import pako from 'pako'





export function pakoParse(string) {
  function base64ToUint8Array(base64String) {
    let padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    let base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/');
    const arrayBuffer = wx.base64ToArrayBuffer(base64);
    return new Uint8Array(arrayBuffer);
  }

  // 解压缩数据
  const uint8Array = base64ToUint8Array(string);
  const inflated = pako.inflate(uint8Array);

  // 改进方案：处理UTF-8编码的字节流
  let bytes = inflated;
  let i = 0;
  let result = '';
  while (i < bytes.length) {
    let byte1 = bytes[i++];
    
    // 单字节字符 (0xxxxxxx)
    if ((byte1 & 0x80) === 0) {
      result += String.fromCharCode(byte1);
    } 
    // 双字节字符 (110xxxxx)
    else if ((byte1 & 0xE0) === 0xC0 && i < bytes.length) {
      let byte2 = bytes[i++] & 0x3F;
      result += String.fromCharCode(((byte1 & 0x1F) << 6) | byte2);
    }
    // 三字节字符 (1110xxxx)
    else if ((byte1 & 0xF0) === 0xE0 && i + 1 < bytes.length) {
      let byte2 = bytes[i++] & 0x3F;
      let byte3 = bytes[i++] & 0x3F;
      result += String.fromCharCode(((byte1 & 0x0F) << 12) | (byte2 << 6) | byte3);
    }
    // 四字节字符 (11110xxx)
    else if ((byte1 & 0xF8) === 0xF0 && i + 2 < bytes.length) {
      let byte2 = bytes[i++] & 0x3F;
      let byte3 = bytes[i++] & 0x3F;
      let byte4 = bytes[i++] & 0x3F;
      let codepoint = ((byte1 & 0x07) << 18) | (byte2 << 12) | (byte3 << 6) | byte4;
      // 处理代理对（Surrogate Pair）
      if (codepoint > 0xFFFF) {
        codepoint -= 0x10000;
        result += String.fromCharCode(
          (codepoint >> 10) + 0xD800,
          (codepoint & 0x3FF) + 0xDC00
        );
      } else {
        result += String.fromCharCode(codepoint);
      }
    }
  }
  return result;
}

// export function pakoEncode(string) {
//   const data = new TextEncoder().encode(string)
//   console.log(data)
//   return btoa(String.fromCharCode(...pako.deflate(data)))
// }



export function pakoEncode(string) {
  // 1. 字符串转Uint8Array（兼容微信小程序无TextEncoder的情况）
  const uint8Array = stringToUint8Array(string);
  
  // 2. 使用pako进行gzip压缩（移除 { to: 'string' } 选项）
  const compressedData = pako.gzip(uint8Array);
  
  // 3. Uint8Array转Base64（微信小程序专用方法）
  const base64Encoded = wx.arrayBufferToBase64(compressedData.buffer);
  
  return base64Encoded;
}

// 兼容微信小程序的字符串转Uint8Array方法
function stringToUint8Array(str) {
  const bytes = [];
  for (let i = 0; i < str.length; i++) {
    const charCode = str.charCodeAt(i);
    // 处理UTF-8编码（简单版，完整版需要更复杂的逻辑）
    if (charCode <= 0x7F) {
      bytes.push(charCode);
    } else if (charCode <= 0x7FF) {
      bytes.push(0xC0 | (charCode >> 6));
      bytes.push(0x80 | (charCode & 0x3F));
    } else {
      // 如需完整支持中文请扩展此部分
      bytes.push(0xE0 | (charCode >> 12));
      bytes.push(0x80 | ((charCode >> 6) & 0x3F));
      bytes.push(0x80 | (charCode & 0x3F));
    }
  }
  return new Uint8Array(bytes);
}