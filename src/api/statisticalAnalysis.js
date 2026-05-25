import request from '@/utils/request'
//数据报表分页
export function reportPage(data) {
  return request({
    url: 'system/report/page',
    method: 'post',
    data

  })
}
//数据报表导出
export function reportExport(data) {
  return request({
    url: '/system/report/export',
    method: 'post',
    data,
    responseType: 'blob' // 表明返回服务器返回的数据类型

  })
}
//车流统计数据分页
export function hourlyEntryStatistics(data) {
  return request({
    url: 'system/traffic/hourlyEntryStatistics',
    method: 'post',
    data

  })
}

//车流统计数据导出
export function hourlyEntryStatisticsExport(data) {
  return request({
    url: '/system/traffic/hourlyEntryStatistics/export',
    method: 'post',
    data,
    responseType: 'blob' // 表明返回服务器返回的数据类型

  })
}
//车流统计折线图
export function hourlyEntryLineChart(data) {
  return request({
    url: 'system/traffic/hourlyEntryLineChart',
    method: 'post',
    data

  })
}
//车流统计柱状图
export function hourlyEntryBarChart(data) {
  return request({
    url: 'system/traffic/hourlyEntryBarChart',
    method: 'post',
    data

  })
}
