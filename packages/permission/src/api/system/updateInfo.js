import request from '@/utils/request'
export function updateInfo(query) {
    return request({
        method: 'get',
        url: 'system/updateInfo/' + query,


    })
}
export function updateInfoList(query) {
    return request({
        method: 'get',
        url: 'system/updateInfo/list',
        params: query,

    })
}
export function updateInfoDelete(data) {
    return request({
        method: 'post',
        url: 'system/updateInfo/delete',
        data

    })
}
export function updateInfoSave(data) {
    return request({
        method: 'post',
        url: 'system/updateInfo/save',
        data

    })
}
export function updateInfoUpdate(data) {
    return request({
        method: 'post',
        url: 'system/updateInfo/update',
        data

    })
}
