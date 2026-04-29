function isJsonStr(str) {
  if (typeof str !== 'string') return false;
  try {
    const result = JSON.parse(str);
    const type = Object.prototype.toString.call(result).toLowerCase();
    return type === '[object object]' || type === '[object array]';
  } catch (err) {
    return false;
  }
}

function isJsonObj(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isEmpty(str) {
  let string = typeof str === 'string' ? str.replace(/\s/g, '') : str;
  string = typeof string === 'number' ? string.toString() : string;
  string = isJsonObj(string) && Object.keys(string)?.length === 0 ? '' : string;
  string = isJsonStr(string) && Object.keys(JSON.parse(string))?.length === 0 ? '' : string;
  return (
    typeof string === 'undefined' ||
    !string ||
    string?.length === 0 ||
    string === '' ||
    string === '0000-00-00 00:00:00' ||
    string === null
  );
}

function formatErrorString(error) {
  if (isEmpty(error)) return 'Empty Error';
  if (error instanceof Error) return error.stack || error.message;
  if (Array.isArray(error) || isJsonObj(error)) return JSON.stringify(error);
  return String(error);
}

function printErrorLog(logDetail) {
  if (process.env.SHOW_ERROR_LOGS === 'true') {
    console.log(`${logDetail}\n`);
  }
}

module.exports = {
  isJsonStr,
  isJsonObj,
  isEmpty,
  formatErrorString,
  printErrorLog,
};
