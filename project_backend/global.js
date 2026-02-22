// globalState.js
/*let currentProgress = 0;

function setUploadProgress(value) {
    currentProgress = value;
}

function getUploadProgress() {
    return currentProgress;
}

// Expose globally
window.setUploadProgress = setUploadProgress;
window.getUploadProgress = getUploadProgress;
*/
let currentUploadId = null;
// progressStore.js (in Node.js)
const progressMap = new Map();

function setProgress(id, percent) {
    progressMap.set(id, percent);
}

function getProgress(id) {
    return progressMap.get(id);
}

function setCurrentUploadId(uploadId) {
    return currentUploadId=uploadId;
}
function getCurrentUploadId() {
    return currentUploadId;
}
export default { setProgress, getProgress,setCurrentUploadId,getCurrentUploadId};
