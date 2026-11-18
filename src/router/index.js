import Vue from 'vue'
import Router from 'vue-router'

Vue.use(Router)

/* Layout */
import Layout from '@/layout'

/* Router Modules */
import homePage from './modules/homePage'; //首页
import videoManagement from './modules/videoManagement'; //视频管理
import operationManagement from './modules/operationManagement'; //运营管理
import reconciliationCenter from './modules/reconciliationCenter'; //对账中心
import yardManagement from './modules/yardManagement'; //车场管理
import specificVehicleManagement from './modules/specificVehicleManagement'; //特定车管理
import equipmentManagement from './modules/equipmentManagement'; //设备管理
import statisticalAnalysis from './modules/statisticalAnalysis'; //统计分析
import systemSettings from './modules/systemSettings'; //系统设置
import merchantManagement from './modules/merchantManagement'; //商户管理
// import cloudBooth from './modules/cloudBooth'; //云岗亭（当前隐藏）


/**
 * Note: sub-menu only appear when route children.length >= 1
 * Detail see: https://panjiachen.github.io/vue-element-admin-site/guide/essentials/router-and-nav.html
 *
 * hidden: true                   if set true, item will not show in the sidebar(default is false)
 * alwaysShow: true               if set true, will always show the root menu
 *                                if not set alwaysShow, when item has more than one children route,
 *                                it will becomes nested mode, otherwise not show the root menu
 * redirect: noRedirect           if set noRedirect will no redirect in the breadcrumb
 * name:'router-name'             the name is used by <keep-alive> (must set!!!)
 * meta : {
    roles: ['admin','editor']    control the page roles (you can set multiple roles)
    title: 'title'               the name show in sidebar and breadcrumb (recommend set)
    icon: 'svg-name'             the icon show in the sidebar
    noCache: true                if set true, the page will no be cached(default is false)
    affix: true                  if set true, the tag will affix in the tags-view
    breadcrumb: false            if set false, the item will hidden in breadcrumb(default is true)
    activeMenu: '/example/list'  if set path, the sidebar will highlight the path you set
  }
 */

/**
 * constantRoutes
 * a base page that does not have permission requirements
 * all roles can be accessed
 */
export const constantRoutes = [

  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [{
      path: '/redirect/:path*',
      component: () => import('@/views/redirect/index')
    }]
  },
  {
    path: '*',
    component: () => import('@/views/login/index'),
    hidden: true
  },
  {
    path: '/login',
    component: () => import('@/views/login/index'),
    hidden: true
  },
  {
    path: '/auth-redirect',
    component: () => import('@/views/login/auth-redirect'),
    hidden: true
  },
  {
    path: '/404',
    component: () => import('@/views/error-page/404'),
    hidden: true
  },
  {
    path: '/401',
    component: () => import('@/views/error-page/401'),
    hidden: true
  },

  // homePage, //首页
  // cloudBooth, //云岗亭
  // videoManagement, //视频管理
  // operationManagement, //运营管理
  // reconciliationCenter, //对账中心
  // yardManagement, //车场管理
  // specificVehicleManagement, //特定车管理
  // equipmentManagement, //设备管理
  // statisticalAnalysis, //统计分析
  // systemSettings, //系统设置
  // merchantManagement, //商户管理
]

/**
 * asyncRoutes
 * the routes that need to be dynamically loaded based on user roles
 */
export const asyncRoutes = [
  homePage, //首页
  // cloudBooth, //云岗亭（当前隐藏）
  videoManagement, //视频管理
  operationManagement, //运营管理
  reconciliationCenter, //对账中心
  yardManagement, //车场管理
  specificVehicleManagement, //特定车管理
  equipmentManagement, //设备管理
  statisticalAnalysis, //统计分析
  systemSettings, //系统设置
  merchantManagement, //商户管理


  /** when your routing map is too long, you can split it into small modules **/

  // 404 page must be placed at the end !!!
  // { path: '*', redirect: '/404', hidden: true },

]

const createRouter = () => new Router({
  // mode: 'history', // require service support
  scrollBehavior: () => ({
    y: 0
  }),
  routes: constantRoutes

})



const router = createRouter()

// Detail see: https://github.com/vuejs/vue-router/issues/1234#issuecomment-357941465
export function resetRouter() {
  const newRouter = createRouter()
  router.matcher = newRouter.matcher // reset router
}

export default router
