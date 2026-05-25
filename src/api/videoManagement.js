import request from '@/utils/request'

//道闸管理分页
export function gateList(data) {
  return request({
    url: '/system/gate/list',
    method: 'get',
    params: data

  })
}
//设备树形列表
export function videoPlay(data) {
  return request({
    url: '/system/replay/videoPlay',
    method: 'post',
    data

  })
}

//历史视频列表查询
export function videoList(data) {
  return request({
    url: '/system/replay/videoList',
    method: 'post',
    data
  })
}
//历史视频下载
export function videoDownload(data) {
  return request({
    url: '/system/replay/videoDownload',
    method: 'post',
    data,
    responseType: 'blob'
  })
}
