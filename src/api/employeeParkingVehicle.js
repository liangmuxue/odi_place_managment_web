import request from '@/utils/request'

/** 分页检索 */
export function employeeParkingVehicleList(params) {
  return request({
    url: 'system/employeeParkingVehicle/list',
    method: 'get',
    params
  })
}

/** 车辆详情 */
export function employeeParkingVehicleDetail(id) {
  return request({
    url: `system/employeeParkingVehicle/${id}`,
    method: 'get',
    params: { id }
  })
}

/** 新增 */
export function employeeParkingVehicleAdd(data) {
  return request({
    url: 'system/employeeParkingVehicle',
    method: 'post',
    data
  })
}

/** 编辑 */
export function employeeParkingVehicleUpdate(id, data) {
  return request({
    url: `system/employeeParkingVehicle/${id}`,
    method: 'put',
    data
  })
}

/** 删除（body: id 数组） */
export function employeeParkingVehicleDelete(ids) {
  return request({
    url: 'system/employeeParkingVehicle',
    method: 'delete',
    data: ids
  })
}

/** 读取全局默认额度 */
export function employeeParkingVehicleGetDefaultHours() {
  return request({
    url: 'system/employeeParkingVehicle/defaultHours',
    method: 'get'
  })
}

/** 修改全局默认额度 */
export function employeeParkingVehicleSetDefaultHours(data) {
  return request({
    url: 'system/employeeParkingVehicle/defaultHours',
    method: 'put',
    data
  })
}

/** 调整单车剩余时长 */
export function employeeParkingVehicleAdjustOne(id, data) {
  return request({
    url: `system/employeeParkingVehicle/${id}/remaining`,
    method: 'put',
    data
  })
}

/** 批量调整剩余时长 */
export function employeeParkingVehicleAdjustBatch(data) {
  return request({
    url: 'system/employeeParkingVehicle/remaining',
    method: 'put',
    data
  })
}

/** 操作日志 */
export function employeeParkingVehicleOperations(params) {
  return request({
    url: 'system/employeeParkingVehicle/operations',
    method: 'get',
    params
  })
}

/** 下载导入模板 */
export function employeeParkingVehicleImportTemplate() {
  return request({
    url: 'system/employeeParkingVehicle/importTemplate',
    method: 'get',
    responseType: 'blob'
  })
}

/** 导入 */
export function employeeParkingVehicleImportExcel(data) {
  return request({
    url: 'system/employeeParkingVehicle/importExcel',
    method: 'post',
    data,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}