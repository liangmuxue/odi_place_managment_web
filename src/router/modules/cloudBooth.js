import Layout from '@/layout'

const cloudBooth = {
  path: '/cloudBooth',
  component: Layout,
  redirect: '/cloudBooth/index',
  children: [
    {
      path: 'index',
      component: () => import('@/views/cloudBooth/index'),
      name: 'CloudBooth',
      meta: {
        title: '云岗亭',
        icon: 'cloudBooth',
        hideBreadcrumb: true
      }
    }
    ]
}

export default cloudBooth
