import request from '@/utils/request'

/**
 * 云岗亭（YApi 项目 698 / cat_3634）
 * 文档：http://59.110.222.2:3000/project/698/interface/api/cat_3634
 */

const BOOTH = '/system/booth'

/** 车场列表与值班人员 */
export function cloudBoothLots() {
  return request({
    url: `${BOOTH}/lots`,
    method: 'get'
  })
}

/** @deprecated 兼容旧引用 */
export function cloudBoothLotSelect() {
  return cloudBoothLots()
}

/** 车场概览 */
export function cloudBoothOverview(params) {
  return request({
    url: `${BOOTH}/overview`,
    method: 'get',
    params
  })
}

/** 通行记录（分页） */
export function cloudBoothPassLog(params) {
  return request({
    url: `${BOOTH}/passLogs`,
    method: 'get',
    params
  })
}

/** @deprecated 兼容旧引用 */
export function cloudBoothPassRecordPage(params) {
  return cloudBoothPassLog(params)
}

/** 车场设备列表 */
export function cloudBoothDevices(params) {
  return request({
    url: `${BOOTH}/devices`,
    method: 'get',
    params
  })
}

/** 全设备最近抓拍（轮询） */
export function cloudBoothCaptures(params) {
  return request({
    url: `${BOOTH}/captures`,
    method: 'get',
    params
  })
}

/** 当前设备窗口：设备、抓拍、车辆计费 */
export function cloudBoothDeviceCurrent(params) {
  return request({
    url: `${BOOTH}/device/current`,
    method: 'get',
    params
  })
}

/** @deprecated 兼容旧引用 */
export function cloudBoothWindowInfo(params) {
  return cloudBoothDeviceCurrent({
    deviceNumber: params.deviceNumber || params.barrierNumber
  })
}

/** 按 recordId 查询车辆 */
export function cloudBoothVehicle(params) {
  return request({
    url: `${BOOTH}/vehicle`,
    method: 'get',
    params
  })
}

/** 按车牌查询在场车辆 */
export function cloudBoothVehicleInPark(params) {
  return request({
    url: `${BOOTH}/vehicle/inPark`,
    method: 'get',
    params
  })
}

/** 修改道闸屏显余位数 */
export function cloudBoothUpdateRemain(data) {
  return request({
    url: `${BOOTH}/remain`,
    method: 'post',
    data
  })
}

/** @deprecated 兼容旧引用 */
export function cloudBoothUpdateFreeNum(data) {
  return cloudBoothUpdateRemain({
    parkId: data.parkId,
    remainNum: data.remainNum != null ? data.remainNum : data.freeNum
  })
}

/** 修改车牌 */
export function cloudBoothUpdatePlate(data) {
  return request({
    url: `${BOOTH}/plate`,
    method: 'post',
    data: {
      deviceNumber: data.deviceNumber || data.barrierNumber,
      recordId: data.recordId != null ? data.recordId : data.entryRecordId,
      plate: data.plate || data.licensePlate || data.newPlate
    }
  })
}

/** 远程开闸 / 抬杆放行（直接调 gate，非 forward） */
export function cloudBoothBOpenGate(data) {
  return request({
    url: '/system/gate/bOpenGate',
    method: 'post',
    data: {
      barrierNumber: data.barrierNumber || data.deviceNumber
    }
  })
}
