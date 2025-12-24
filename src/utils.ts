import crypto from 'crypto-js';

// let keys = { key: '1476', secret: '1728b6cac0de44328e071cefd8d0d94b' };

export interface IEncryptedData {
  apiKey: string;
  secretKey: string;
  hashHex: string;
  apiRequestId: string;
  apiTimestamp: number;
}

export function encrypt(apiKey: string, secretKey: string): IEncryptedData {
  // 控制台调试
  // console.log(`当前API-KEY: ${apiKey}, 当前API-SECRET-KEY: ${secretKey}`);

  // 获取请求体中的 JSON 字符串和解析后的对象
  const requestData: Record<string, unknown> = {};

  // 获取当前时间戳和请求ID
  const apiTimestamp = Date.now();
  const apiRequestId = generateUUID();

  // 将签名所需的字段添加到请求体中
  requestData['API-KEY'] = apiKey;
  requestData['API-TIMESTAMP'] = apiTimestamp;
  requestData['API-REQUEST-ID'] = apiRequestId;
  requestData['API-SECRET-KEY'] = secretKey;

  // 对请求数据进行排序
  const sortedParams = Object.keys(requestData)
    .sort()
    .reduce(
      (result, key) => {
        result[key] = requestData[key];
        return result;
      },
      {} as Record<string, unknown>,
    );

  // 添加 API_SECRET_KEY 到排序后的参数，确保排序包含秘钥
  sortedParams['API-SECRET-KEY'] = secretKey;

  // 拼接签名字符串
  let paramString = '';
  Object.keys(sortedParams).forEach((key) => {
    const value = sortedParams[key];
    if (Array.isArray(value) && typeof value === 'object') {
      paramString += key + JSON.stringify(value);
    } else {
      paramString += key + (typeof value === 'number' ? value : String(value));
    }
  });

  // console.log('签名字符串:', paramString);

  // 生成签名
  const hash = crypto.MD5(paramString, crypto.enc.Utf8.parse(secretKey));
  const hashHex = crypto.enc.Hex.stringify(hash);

  // 输出签名结果到控制台
  // console.log('Generated Sign:', hashHex);

  return {
    apiKey,
    secretKey,
    hashHex,
    apiRequestId,
    apiTimestamp,
  };
}

// 自定义函数生成 UUID
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
