<template>
  <div class="cloud-booth">
    <div class="booth-grid">
      <aside class="left-col">
        <div class="panel identity-panel">
          <div class="op-bar">
            <div class="op-identity">
              <div class="op-name">{{ operatorName }}</div>
              <el-dropdown trigger="click" @command="onLotChange">
                <button type="button" class="lot-trigger" title="切换车场">
                  <span class="lot-name">{{ currentLotName || '请选择车场' }}</span>
                  <span class="caret">▾</span>
                </button>
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item
                    v-for="lot in lotList"
                    :key="lot.id"
                    :command="lot.id"
                  >
                    {{ lot.name }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-label">今日实收</div>
            <div class="stat-value">¥ {{ overview.totalIncome | moneyInt }}</div>
            <div class="stat-sub">
              <div>微信实收 <b>{{ overview.wechatIncome | money }}</b></div>
              <div>钱包实收 <b>{{ overview.walletIncome | money }}</b></div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-label">道闸屏显余位数</div>
            <div class="stat-value-row">
              <div class="stat-value">{{ overview.freeNum }}</div>
              <button
                type="button"
                class="btn-edit"
                title="修改道闸屏显余位数"
                @click="openRemainDialog"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
              </button>
            </div>
            <div class="stat-sub">
              <div>总车位 <b>{{ overview.totalSpaces }}</b></div>
              <div>在场数 <b>{{ overview.inUseCount }}</b></div>
            </div>
          </div>
        </div>

        <div class="panel log-panel">
          <div ref="logWrap" class="log-table-wrap">
          <el-table
            :data="passList"
            size="mini"
            :height="logTableHeight"
            highlight-current-row
            class="log-table"
            @row-click="onPassRowClick"
          >
            <el-table-column prop="licensePlate" label="车牌号" min-width="96" show-overflow-tooltip />
            <el-table-column label="方向" width="66" align="center">
              <template slot-scope="{ row }">
                <span :class="row.direction === 2 ? 'dir-out' : 'dir-in'">
                  {{ row.directionName || (row.direction === 2 ? '出场' : '入场') }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="passTime" label="通行时间" min-width="148" show-overflow-tooltip />
          </el-table>
          </div>
          <div class="log-pager">
          <el-pagination
            small
            layout="prev, pager, next"
            :current-page.sync="passQuery.pageNum"
            :page-size="passQuery.pageSize"
            :total="passQuery.total"
            @current-change="loadPassRecords"
          />
          </div>
        </div>
      </aside>

      <section class="right-col">
        <div class="panel video-panel">
          <div class="video-toolbar">
            <el-radio-group
              v-model="layoutMode"
              size="mini"
              class="layout-switch"
              @change="onLayoutChange"
            >
              <el-radio-button :label="1">单屏</el-radio-button>
              <el-radio-button :label="4">四分屏</el-radio-button>
              <el-radio-button :label="8">八分屏</el-radio-button>
            </el-radio-group>
            <div class="video-pager">
              <el-button size="mini" :disabled="videoPage <= 1" @click="changeVideoPage(-1)">
                上一页
              </el-button>
              <span class="video-page-info">{{ videoPage }} / {{ videoTotalPages }}</span>
              <el-button
                size="mini"
                :disabled="videoPage >= videoTotalPages"
                @click="changeVideoPage(1)"
              >
                下一页
              </el-button>
            </div>
          </div>
          <div class="video-grid" :class="'layout-' + layoutMode">
            <div
              v-for="(slot, idx) in screenSlots"
              :key="idx"
              class="cam"
              :class="{ active: activeSlotIdx === idx }"
              @click="selectSlot(idx)"
            >
              <div
                v-if="boothVideoEnabled && slot.barrierNumber"
                class="cam-mode-tabs"
                @click.stop
              >
                <button
                  type="button"
                  :class="{ active: slot.viewMode !== 'video' }"
                  @click="setSlotViewMode(idx, 'image')"
                >
                  图片
                </button>
                <button
                  type="button"
                  :class="{ active: slot.viewMode === 'video' }"
                  @click="setSlotViewMode(idx, 'video')"
                >
                  视频
                </button>
              </div>
              <span v-if="activeSlotIdx === idx" class="cam-status">当前</span>
              <div class="cam-bar">
                <el-select
                  v-model="slot.barrierNumber"
                  size="mini"
                  class="cam-device-select"
                  placeholder="请选择设备"
                  @click.native.stop
                  @change="onSlotDeviceChange(idx)"
                >
                  <el-option label="请选择设备" value="" />
                  <el-option
                    v-for="g in gateList"
                    :key="g.barrierNumber"
                    :label="g.name"
                    :value="g.barrierNumber"
                  />
                </el-select>
              </div>
              <div class="cam-frame">
                <div class="cam-frame-inner">
                  <template v-if="!slot.barrierNumber">
                    <div class="cam-empty">未绑定设备</div>
                  </template>
                  <template v-else-if="boothVideoEnabled && slot.viewMode === 'video'">
                    <div v-if="slot.snapshotUrl" class="cam-video">
                      <img :src="slot.snapshotUrl" alt="" />
                      <div class="cam-video-mask">
                        <span class="cam-video-live">LIVE</span>
                        <span class="cam-video-play" aria-hidden="true" />
                      </div>
                    </div>
                    <div v-else class="cam-video-empty">
                      <div class="cam-icon" />
                      <span>暂无视频流</span>
                    </div>
                  </template>
                  <template v-else>
                    <img
                      v-if="slot.snapshotUrl"
                      class="cam-shot"
                      :src="slot.snapshotUrl"
                      alt=""
                    />
                    <div v-else class="cam-icon" />
                  </template>
                  <div v-if="slot.licensePlate" class="plate-tag">{{ slot.licensePlate }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="panel deal-panel">
          <div class="deal-device">
            <span class="deal-device-label">当前设备</span>
            <span class="deal-device-name">{{ activeGateName || '—' }}</span>
          </div>
          <div class="deal-row">
            <div class="deal-left">
              <div class="info-box">
                <div class="kv-grid">
                  <div class="kv"><span class="k">入场时间</span><span class="v">{{ vehicle.entryTime || '—' }}</span></div>
                  <div class="kv"><span class="k">停车费用</span><span class="v em">{{ vehicle.parkingFee | moneyLabel }}</span></div>
                  <div class="kv"><span class="k">出场时间</span><span class="v">{{ vehicle.leaveTime || '—' }}</span></div>
                  <div class="kv"><span class="k">已预缴</span><span class="v">{{ vehicle.prepaidAmount | moneyLabel }}</span></div>
                  <div class="kv"><span class="k">停车时长</span><span class="v">{{ vehicleParkingDuration }}</span></div>
                  <div class="kv"><span class="k">已减免</span><span class="v">{{ vehicle.discountAmount | moneyLabel }}</span></div>
                  <div class="kv"><span class="k">车辆分类</span><span class="v">{{ vehicle.vehicleCategoryName || '—' }}</span></div>
                  <div class="kv"><span class="k">车辆类型</span><span class="v">{{ vehicle.vehicleTypeName || '—' }}</span></div>
                  <div class="kv"><span class="k">车牌号码</span><span class="v">{{ vehicle.licensePlate || '—' }}</span></div>
                  <div class="kv"><span class="k">应收金额</span><span class="v em">{{ vehicle.receivableAmount | moneyLabel }}</span></div>
                </div>
              </div>
            </div>
            <div class="deal-right">
              <div class="info-box">
                <div class="amount-box">
                  <div class="amount-label">待缴金额</div>
                  <div
                    class="amount-value"
                    :class="{ zero: !vehicle.dueAmount }"
                  >
                    {{ vehicle.dueAmount | moneyLabel }}
                  </div>
                </div>
                <div class="deal-actions">
                  <el-button
                    type="danger"
                    class="booth-btn-lg"
                    :disabled="!canEditPlate"
                    @click="openPlateDialog"
                  >
                    修改车牌
                  </el-button>
                  <el-button type="success" class="booth-btn-lg" @click="onManualAction">
                    {{ isEntryGate ? '手动入场' : '手动出场' }}
                  </el-button>
                  <el-button type="primary" class="booth-btn-lg" @click="onGateAction">
                    {{ isEntryGate ? '远程开闸' : '抬杆放行' }}
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>

    <RemainDialog ref="remainDialog" @success="onRemainUpdated" />
    <PlateDialog ref="plateDialog" @success="onPlateUpdated" />
    <ManualEntryDialog ref="manualEntryDialog" @success="refreshAfterManual" />
    <ManualExitDialog ref="manualExitDialog" @success="refreshAfterManual" />
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { parseTime, getMoney } from '@/utils'
import { getVehicleCategoryLabel } from '@/utils/vehicleCategory'
import {
  cloudBoothLots,
  cloudBoothOverview,
  cloudBoothPassLog,
  cloudBoothDevices,
  cloudBoothCaptures,
  cloudBoothDeviceCurrent,
  cloudBoothVehicle,
  cloudBoothVehicleInPark,
  cloudBoothBOpenGate
} from '@/api/cloudBooth'
import {
  vehicleEntryList,
  getGateByParkId
} from '@/api/operationManagement'
import { lotSelect } from '@/api/yardManagement'
import RemainDialog from './components/RemainDialog.vue'
import PlateDialog from './components/PlateDialog.vue'
import ManualEntryDialog from './components/ManualEntryDialog.vue'
import ManualExitDialog from './components/ManualExitDialog.vue'

/** 临时关闭：窗口「视频」切换与视频流展示，恢复时改为 true */
const BOOTH_VIDEO_ENABLED = false

function parseEntryTimestamp(time) {
  if (time == null || time === '' || time === '—') return null
  if (typeof time === 'number') {
    return String(time).length === 10 ? time * 1000 : time
  }
  if (typeof time === 'string' && /^[0-9]+$/.test(time)) {
    const n = parseInt(time, 10)
    return String(n).length === 10 ? n * 1000 : n
  }
  const ts = new Date(String(time).replace(/-/g, '/')).getTime()
  return Number.isNaN(ts) ? null : ts
}

function formatParkingDuration(ms) {
  if (!Number.isFinite(ms) || ms < 0) return '—'
  if (ms < 60000) return '不足1分钟'
  const totalMinutes = Math.floor(ms / 60000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours > 0 && minutes > 0) return `${hours}小时${minutes}分`
  if (hours > 0) return `${hours}小时`
  return `${minutes}分钟`
}

const emptyVehicle = () => ({
  licensePlate: '',
  entryTime: '',
  leaveTime: '',
  parkingDuration: '',
  vehicleCategoryName: '',
  vehicleTypeName: '',
  parkingFee: null,
  prepaidAmount: null,
  discountAmount: null,
  receivableAmount: null,
  dueAmount: null,
  entryRecordId: null
})

export default {
  name: 'CloudBooth',
  components: { RemainDialog, PlateDialog, ManualEntryDialog, ManualExitDialog },
  filters: {
    money(v) {
      if (v === null || v === undefined || v === '') return '0.00'
      return getMoney(Number(v) || 0)
    },
    moneyInt(v) {
      if (v === null || v === undefined || v === '') return '0'
      return String(Math.round(Number(v) || 0))
    },
    moneyLabel(v) {
      if (v === null || v === undefined || v === '') return '—'
      return '¥ ' + getMoney(Number(v) || 0)
    }
  },
  data() {
    return {
      lotList: [],
      currentLotId: null,
      overview: {
        totalIncome: 0,
        wechatIncome: 0,
        walletIncome: 0,
        freeNum: 0,
        totalSpaces: 0,
        inUseCount: 0
      },
      passList: [],
      passQuery: { pageNum: 1, pageSize: 8, total: 0 },
      gateList: [],
      layoutMode: 8,
      videoPage: 1,
      screenSlots: [],
      activeSlotIdx: 0,
      activeBarrierNumber: '',
      vehicle: emptyVehicle(),
      pollTimer: null,
      logTableHeight: 240,
      operatorDisplayName: '',
      durationTick: Date.now()
    }
  },
  computed: {
    ...mapGetters(['name']),
    operatorName() {
      return this.operatorDisplayName || this.name || '值班员'
    },
    currentLotName() {
      const lot = this.lotList.find(l => l.id === this.currentLotId)
      return lot ? lot.name : ''
    },
    activeGate() {
      return this.gateList.find(g => g.barrierNumber === this.activeBarrierNumber)
    },
    activeGateName() {
      return this.activeGate ? this.activeGate.name : ''
    },
    isEntryGate() {
      const g = this.activeGate
      if (!g) return false
      if (g.direction === 'entry') return true
      if (g.direction === 'exit') return false
      const t = g.type
      return t === 1 || t === 2
    },
    videoTotalPages() {
      const n = this.gateList.length
      return Math.max(1, Math.ceil(n / this.layoutMode))
    },
    canEditPlate() {
      return !!(this.vehicle.licensePlate || this.activeBarrierNumber)
    },
    boothVideoEnabled() {
      return BOOTH_VIDEO_ENABLED
    },
    vehicleParkingDuration() {
      void this.durationTick
      const entryMs = parseEntryTimestamp(this.vehicle.entryTime)
      if (entryMs) {
        return formatParkingDuration(Date.now() - entryMs)
      }
      return this.vehicle.parkingDuration || '—'
    }
  },
  created() {
    this.initPage()
  },
  mounted() {
    this.durationTimer = setInterval(() => {
      this.durationTick = Date.now()
    }, 30000)
    this.$nextTick(() => {
      this.updateLogTableHeight()
    })
    window.addEventListener('resize', this.updateLogTableHeight)
  },
  beforeDestroy() {
    if (this.durationTimer) clearInterval(this.durationTimer)
    this.clearPoll()
    window.removeEventListener('resize', this.updateLogTableHeight)
  },
  methods: {
    pickNum(a, b, fallback) {
      if (a !== undefined && a !== null && a !== '') return a
      if (b !== undefined && b !== null && b !== '') return b
      return fallback
    },
    pickVal(a, b) {
      if (a !== undefined && a !== null) return a
      return b
    },
    updateLogTableHeight() {
      const wrap = this.$refs.logWrap
      if (!wrap) return
      const h = wrap.clientHeight
      if (h > 80) {
        this.logTableHeight = h
      }
    },
    initPage() {
      this.loadLots().then(() => {
        if (this.currentLotId) {
          this.refreshAll()
          this.startPoll()
        }
      })
    },
    startPoll() {
      this.clearPoll()
      this.pollTimer = setInterval(() => {
        this.refreshCaptures(false)
        this.loadPassRecords(false)
        if (this.activeBarrierNumber) {
          this.loadWindowInfo(false)
        }
      }, 15000)
    },
    clearPoll() {
      if (this.pollTimer) {
        clearInterval(this.pollTimer)
        this.pollTimer = null
      }
    },
    normalizeLot(row) {
      const id = row.parkId != null ? row.parkId : row.id
      return {
        ...row,
        id,
        name: row.parkName || row.name || ''
      }
    },
    loadLots() {
      return cloudBoothLots()
        .then(res => {
          const d = res.data || {}
          this.operatorDisplayName = d.operatorName || ''
          this.lotList = (d.lots || []).map(this.normalizeLot)
        })
        .catch(() =>
          lotSelect().then(res => {
            this.lotList = (res.data || []).map(this.normalizeLot)
          })
        )
        .finally(() => {
          if (this.lotList.length && !this.currentLotId) {
            this.currentLotId = this.lotList[0].id
          }
        })
    },
    applyOverviewFromApi(d) {
      if (!d || typeof d !== 'object') return
      this.overview = {
        totalIncome: this.pickNum(d.todayIncome, d.totalIncome, 0),
        wechatIncome: this.pickNum(d.wxIncome, d.wechatIncome, 0),
        walletIncome: this.pickNum(d.walletIncome, d.walletPay, 0),
        freeNum: this.pickNum(d.remainNum, d.freeNum, 0),
        totalSpaces: this.pickNum(d.totalNum, d.totalSpaces, 0),
        inUseCount: this.pickNum(d.presentNum, d.inUseCount, 0)
      }
    },
    onLotChange(lotId) {
      if (lotId === this.currentLotId) return
      this.currentLotId = lotId
      this.videoPage = 1
      this.refreshAll()
      this.$message.success('已切换车场')
    },
    refreshAll() {
      this.loadOverview()
      this.loadPassRecords()
      this.loadGates(true)
      this.$nextTick(() => this.updateLogTableHeight())
    },
    refreshAfterManual() {
      this.loadPassRecords(false)
      this.loadWindowInfo(false)
      this.loadOverview()
    },
    loadOverview() {
      if (!this.currentLotId) return
      cloudBoothOverview({ parkId: this.currentLotId })
        .then(res => {
          this.applyOverviewFromApi(res.data || {})
        })
        .catch(() => {})
    },
    loadPassRecords(showLoading = true) {
      if (!this.currentLotId) return
      const para = {
        parkId: this.currentLotId,
        pageNum: this.passQuery.pageNum,
        pageSize: this.passQuery.pageSize
      }
      const req = cloudBoothPassLog(para)
        .then(res => {
          const rows = res.rows || (res.data && res.data.rows) || res.data || []
          this.passList = (Array.isArray(rows) ? rows : []).map(this.normalizePassRow)
          this.passQuery.total = res.total != null ? res.total : 0
        })
        .catch(() => {
          return vehicleEntryList({
            parkingLotId: this.currentLotId,
            pageNum: this.passQuery.pageNum,
            pageSize: this.passQuery.pageSize
          }).then(res => {
            const data = res.data || {}
            this.passList = (data.list || []).map(row => ({
              licensePlate: row.licensePlate,
              direction: row.leaveTime ? 2 : 1,
              directionName: row.leaveTime ? '出场' : '入场',
              passTime: parseTime(row.leaveTime || row.entryTime, '{m}-{d} {h}:{i}:{s}'),
              entryRecordId: row.id
            }))
            this.passQuery.total = data.total || 0
          })
        })
        .finally(() => {
          this.$nextTick(() => this.updateLogTableHeight())
        })
      if (showLoading) return req
      return req
    },
    normalizePassRow(row) {
      const dir = row.direction
      return {
        licensePlate: row.licensePlate || row.plate,
        direction: dir,
        directionName:
          row.directionName ||
          (dir === 2 ? '出场' : dir === 1 ? '入场' : ''),
        passTime:
          row.passTimeStr ||
          row.passTime ||
          (row.passTime != null ? parseTime(row.passTime, '{m}-{d} {h}:{i}:{s}') : row.time),
        entryRecordId: row.recordId != null ? row.recordId : row.entryRecordId || row.id
      }
    },
    normalizeDevice(d) {
      return {
        deviceId: d.deviceId,
        barrierNumber: d.deviceNumber,
        name: d.deviceName,
        type: d.gateType,
        direction: d.direction,
        online: d.online,
        snapshotUrl: '',
        licensePlate: ''
      }
    },
    captureImageUrl(cap) {
      if (!cap) return ''
      if (cap.img) return cap.img
      const p = cap.imgPath
      if (p && (p.indexOf('http://') === 0 || p.indexOf('https://') === 0)) return p
      return ''
    },
    mergeDeviceCapture(device, cap) {
      if (!cap) return device
      return {
        ...device,
        licensePlate: cap.plate || device.licensePlate,
        snapshotUrl: this.captureImageUrl(cap) || device.snapshotUrl,
        captureTime: cap.captureTime
      }
    },
    buildGateList(devices, captures) {
      const capMap = {}
      ;(captures || []).forEach(c => {
        const key = c.deviceNumber != null ? String(c.deviceNumber) : ''
        if (key) capMap[key] = c
      })
      return (devices || []).map(d => {
        const dev = this.normalizeDevice(d)
        return this.mergeDeviceCapture(dev, capMap[dev.barrierNumber])
      })
    },
    refreshCaptures() {
      if (!this.currentLotId) return Promise.resolve()
      return cloudBoothCaptures({ parkId: this.currentLotId })
        .then(res => {
          const caps = res.data || []
          if (!this.gateList.length) return
          const capMap = {}
          caps.forEach(c => {
            capMap[String(c.deviceNumber)] = c
          })
          this.gateList = this.gateList.map(g =>
            this.mergeDeviceCapture(g, capMap[g.barrierNumber])
          )
          this.syncSlotsFromGates()
        })
        .catch(() => {})
    },
    syncSlotsFromGates() {
      this.screenSlots.forEach(slot => {
        if (!slot.barrierNumber) return
        const g = this.gateList.find(x => x.barrierNumber === slot.barrierNumber)
        if (g) {
          slot.snapshotUrl = g.snapshotUrl || slot.snapshotUrl
          slot.licensePlate = g.licensePlate || slot.licensePlate
        }
      })
    },
    loadGates(resetLayout) {
      if (!this.currentLotId) return Promise.resolve()
      const parkId = this.currentLotId
      return Promise.all([
        cloudBoothDevices({ parkId }),
        cloudBoothCaptures({ parkId })
      ])
        .then(([devRes, capRes]) => {
          this.gateList = this.buildGateList(devRes.data || [], capRes.data || [])
        })
        .catch(() => {
          return getGateByParkId({ parkId }).then(res => {
            this.gateList = (res.data || []).map(g => ({
              ...g,
              barrierNumber: g.barrierNumber || g.deviceNumber,
              snapshotUrl: g.snapshotUrl || g.lastImg || g.entryImg,
              licensePlate: g.licensePlate || g.plate
            }))
          })
        })
        .finally(() => {
          if (resetLayout) {
            this.pickDefaultLayout()
            this.videoPage = 1
          }
          this.rebuildSlots()
          if (!this.activeBarrierNumber && this.gateList.length) {
            this.activeBarrierNumber = this.gateList[0].barrierNumber
            this.activeSlotIdx = 0
          }
          this.loadWindowInfo(false)
        })
    },
    pickDefaultLayout() {
      const n = this.gateList.length
      if (n <= 1) this.layoutMode = 1
      else if (n <= 4) this.layoutMode = 4
      else this.layoutMode = 8
    },
    setSlotViewMode(idx, mode) {
      if (!BOOTH_VIDEO_ENABLED) return
      const slot = this.screenSlots[idx]
      if (!slot) return
      this.$set(slot, 'viewMode', mode === 'video' ? 'video' : 'image')
    },
    rebuildSlots() {
      const prevView = {}
      this.screenSlots.forEach(s => {
        if (s.barrierNumber) {
          prevView[s.barrierNumber] = s.viewMode || 'image'
        }
      })
      const start = (this.videoPage - 1) * this.layoutMode
      const slots = []
      for (let i = 0; i < this.layoutMode; i++) {
        const g = this.gateList[start + i]
        const bn = g ? g.barrierNumber : ''
        slots.push({
          barrierNumber: bn,
          snapshotUrl: g ? (g.snapshotUrl || g.captureUrl || '') : '',
          licensePlate: g ? (g.licensePlate || '') : '',
          viewMode: bn && BOOTH_VIDEO_ENABLED ? prevView[bn] || 'image' : 'image'
        })
      }
      this.screenSlots = slots
      const pageNumbers = slots.map(s => s.barrierNumber).filter(Boolean)
      if (!pageNumbers.length) {
        this.activeSlotIdx = 0
        this.activeBarrierNumber = ''
        return
      }
      if (pageNumbers.indexOf(this.activeBarrierNumber) === -1) {
        this.activeSlotIdx = slots.findIndex(s => s.barrierNumber)
        this.activeBarrierNumber = slots[this.activeSlotIdx].barrierNumber
      } else {
        this.activeSlotIdx = slots.findIndex(
          s => s.barrierNumber === this.activeBarrierNumber
        )
      }
    },
    onLayoutChange() {
      this.videoPage = 1
      this.rebuildSlots()
    },
    changeVideoPage(delta) {
      this.videoPage += delta
      this.rebuildSlots()
      this.loadWindowInfo(false)
    },
    onSlotDeviceChange(idx) {
      const bn = this.screenSlots[idx].barrierNumber
      if (!bn) return
      this.activeSlotIdx = idx
      this.activeBarrierNumber = bn
      const g = this.gateList.find(x => x.barrierNumber === bn)
      if (g) {
        this.screenSlots[idx].snapshotUrl = g.snapshotUrl || g.captureUrl
        this.screenSlots[idx].licensePlate = g.licensePlate
      }
      this.loadWindowInfo()
    },
    selectSlot(idx) {
      const bn = this.screenSlots[idx].barrierNumber
      if (!bn) {
        this.$message.warning('请先为本屏选择设备')
        return
      }
      this.activeSlotIdx = idx
      this.activeBarrierNumber = bn
      this.loadWindowInfo()
    },
    loadWindowInfo(showMsg) {
      if (!this.currentLotId || !this.activeBarrierNumber) {
        this.vehicle = emptyVehicle()
        return Promise.resolve()
      }
      return cloudBoothDeviceCurrent({
        deviceNumber: this.activeBarrierNumber
      })
        .then(res => {
          this.applyDeviceWindow(res.data || {})
        })
        .catch(() => {
          if (showMsg) this.vehicle = emptyVehicle()
        })
    },
    applyDeviceWindow(payload) {
      const cap = payload.capture
      if (cap) {
        const slot = this.screenSlots[this.activeSlotIdx]
        if (slot) {
          const url = this.captureImageUrl(cap)
          if (url) slot.snapshotUrl = url
          if (cap.plate) slot.licensePlate = cap.plate
        }
      }
      if (payload.vehicle) {
        this.applyVehicle(payload.vehicle)
      } else if (cap && cap.plate) {
        this.vehicle = {
          ...emptyVehicle(),
          licensePlate: cap.plate,
          entryRecordId: cap.recordId
        }
      }
    },
    applyVehicle(d) {
      const leaveStr = d.leaveTimeStr != null ? d.leaveTimeStr : d.leaveTime
      this.vehicle = {
        licensePlate: d.licensePlate || d.plate || '',
        entryTime: d.entryTimeStr || d.entryTime || d.inTime || '',
        leaveTime: leaveStr != null && leaveStr !== '' ? leaveStr : '—',
        parkingDuration: d.durationText || d.parkingDuration || d.duration || '',
        vehicleCategoryName: getVehicleCategoryLabel(d),
        vehicleTypeName: d.vehicleTypeName || d.typeName || '',
        parkingFee: this.pickVal(d.parkingFee, d.fee),
        prepaidAmount: this.pickVal(d.paidAmount, this.pickVal(d.prepaidAmount, d.paid)),
        discountAmount: this.pickVal(d.discountAmount, d.discount),
        receivableAmount: this.pickVal(d.receivableAmount, d.receivable),
        dueAmount: this.pickVal(d.dueAmount, d.due),
        entryRecordId: d.recordId != null ? d.recordId : d.entryRecordId || d.id
      }
      const slot = this.screenSlots[this.activeSlotIdx]
      if (slot && this.vehicle.licensePlate) {
        slot.licensePlate = this.vehicle.licensePlate
      }
    },
    onPassRowClick(row) {
      if (row.entryRecordId) {
        this.loadVehicleByRecord(row.entryRecordId)
        return
      }
      if (row.licensePlate) {
        this.loadVehicleByPlate(row.licensePlate)
      }
    },
    loadVehicleByRecord(recordId) {
      cloudBoothVehicle({ recordId })
        .then(res => this.applyVehicle(res.data || {}))
        .catch(() => {})
    },
    loadVehicleByPlate(plate) {
      cloudBoothVehicleInPark({
        parkId: this.currentLotId,
        plate,
        deviceNumber: this.activeBarrierNumber || undefined
      })
        .then(res => this.applyVehicle(res.data || { plate }))
        .catch(() => {
          this.vehicle = { ...emptyVehicle(), licensePlate: plate }
        })
    },
    openRemainDialog() {
      if (!this.currentLotId) return
      this.$refs.remainDialog.open({
        parkId: this.currentLotId,
        freeNum: this.overview.freeNum,
        totalSpaces: this.overview.totalSpaces
      })
    },
    onRemainUpdated(freeNum, overviewData) {
      if (overviewData) {
        this.applyOverviewFromApi(overviewData)
      } else {
        this.overview.freeNum = freeNum
      }
    },
    openPlateDialog() {
      if (!this.canEditPlate) {
        this.$message.warning('当前窗口无通行数据，无法修改车牌')
        return
      }
      this.$refs.plateDialog.open({
        parkId: this.currentLotId,
        barrierNumber: this.activeBarrierNumber,
        entryRecordId: this.vehicle.entryRecordId,
        licensePlate: this.vehicle.licensePlate
      })
    },
    onPlateUpdated(plate, windowData) {
      if (windowData) {
        this.applyDeviceWindow(windowData)
      } else {
        this.vehicle.licensePlate = plate
        this.loadWindowInfo(false)
      }
      this.loadPassRecords(false)
    },
    onManualAction() {
      if (this.isEntryGate) {
        const slot = this.screenSlots[this.activeSlotIdx]
        this.$refs.manualEntryDialog.open({
          parkingLotId: this.currentLotId,
          parkingLotName: this.currentLotName,
          barrierNumber: this.activeGate ? this.activeGate.barrierNumber : '',
          barrierName: this.activeGate ? this.activeGate.name : '',
          barrierType: this.activeGate ? this.activeGate.type : '',
          licensePlate: this.vehicle.licensePlate || (slot && slot.licensePlate) || '',
          snapshotUrl: slot && slot.snapshotUrl ? slot.snapshotUrl : ''
        })
      } else if (this.vehicle.entryRecordId) {
        const slot = this.screenSlots[this.activeSlotIdx]
        this.$refs.manualExitDialog.open({
          recordId: this.vehicle.entryRecordId,
          licensePlate:
            this.vehicle.licensePlate || (slot && slot.licensePlate) || '',
          snapshotUrl: slot && slot.snapshotUrl ? slot.snapshotUrl : '',
          leaveBarrierNumber: this.activeGate ? this.activeGate.barrierNumber : '',
          leaveBarrierName: this.activeGate ? this.activeGate.name : '',
          leaveBarrierType: this.activeGate != null ? this.activeGate.type : ''
        })
      } else {
        this.$message.warning('请先选择在场车辆记录')
      }
    },
    onGateAction() {
      const gate = this.activeGate
      if (!gate || !gate.barrierNumber) {
        this.$message.warning('请选择设备')
        return
      }
      const successMsg = this.isEntryGate ? '远程开闸成功' : '抬杆放行成功'
      cloudBoothBOpenGate({ barrierNumber: gate.barrierNumber })
        .then(() => {
          this.$message.success(successMsg)
          if (!this.isEntryGate) {
            this.refreshAfterManual()
          }
        })
        .catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
$booth-primary: #009688;
$booth-primary-light: #e0f2f1;

.cloud-booth {
  height: calc(100vh - 100px);
  max-height: calc(100vh - 100px);
  padding: 12px;
  background: #f5f7fa;
  box-sizing: border-box;
  overflow: hidden;
}
.booth-grid {
  display: grid;
  grid-template-columns: 380px minmax(0, 1fr);
  gap: 12px;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}
.left-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  overflow: hidden;
  padding: 10px;
}
.right-col {
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  gap: 8px;
  min-height: 0;
  overflow: hidden;
}
.panel {
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  min-height: 0;
}
.identity-panel {
  flex-shrink: 0;
}
.op-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px 10px;
}
.op-identity {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.op-name {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.5px;
  line-height: 1.15;
  color: #303133;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.lot-trigger {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  height: 24px;
  padding: 0;
  border: none;
  background: transparent;
  color: $booth-primary;
  font-size: 13px;
  cursor: pointer;
  line-height: 1.2;
  &:hover {
    color: #26a69a;
  }
  .lot-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .caret {
    flex-shrink: 0;
    font-size: 10px;
    opacity: 0.85;
  }
}
.stat-card {
  padding: 12px 16px 14px;
  border-top: 1px solid #ebeef5;
}
.stat-label {
  color: #909399;
  font-size: 13px;
  margin-bottom: 6px;
}
.stat-value {
  font-size: 34px;
  font-weight: 700;
  line-height: 1.1;
  margin-bottom: 10px;
  color: #303133;
  word-break: break-all;
}
.stat-value-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 10px;
  .stat-value {
    margin-bottom: 0;
  }
}
.btn-edit {
  width: 22px;
  height: 22px;
  padding: 0;
  border: none;
  border-radius: 3px;
  background: transparent;
  color: $booth-primary;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  opacity: 0.85;
  &:hover {
    opacity: 1;
    background: $booth-primary-light;
  }
  svg {
    width: 14px;
    height: 14px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
}
.stat-sub {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px 12px;
  font-size: 12px;
  color: #909399;
  b {
    color: #303133;
    font-weight: 600;
    margin-left: 4px;
  }
}
.log-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}
.log-table-wrap {
  flex: 1;
  min-height: 0;
  overflow: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
}
.log-pager {
  flex-shrink: 0;
  display: flex;
  justify-content: center;
  padding: 6px 8px 8px;
  border-top: 1px solid #ebeef5;
}
.video-page-info {
  min-width: 64px;
  text-align: center;
}
::v-deep .log-table {
  th {
    background: #fafafa !important;
    color: #909399;
    font-weight: 500;
    padding: 10px 12px !important;
  }
  td {
    padding: 10px 12px !important;
    font-size: 13px;
  }
  .current-row > td {
    background: $booth-primary-light !important;
    color: $booth-primary;
  }
}
.dir-in {
  color: $booth-primary;
}
.dir-out {
  color: #67c23a;
}
.video-panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  height: 100%;
}
.video-toolbar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 8px;
  border-bottom: 1px solid #ebeef5;
}
.video-pager {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #909399;
}
::v-deep .layout-switch {
  .el-radio-button__inner {
    padding: 7px 12px;
    font-size: 12px;
  }
  .el-radio-button__orig-radio:checked + .el-radio-button__inner {
    background-color: $booth-primary;
    border-color: $booth-primary;
    box-shadow: -1px 0 0 0 $booth-primary;
  }
}
.video-grid {
  flex: 1;
  display: grid;
  gap: 6px;
  padding: 6px;
  min-height: 0;
  overflow: hidden;
  &.layout-1 {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
  }
  &.layout-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: repeat(2, minmax(0, 1fr));
  }
  &.layout-8 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-template-rows: repeat(2, minmax(0, 1fr));
  }
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
}
.cam {
  position: relative;
  background: #f5f7fa;
  border: 2px solid #dcdfe6;
  border-radius: 4px;
  min-width: 0;
  min-height: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  overflow: hidden;
  &:hover {
    border-color: rgba(0, 150, 136, 0.55);
  }
  &.active {
    border-color: $booth-primary;
    outline: 3px solid rgba(0, 150, 136, 0.22);
    outline-offset: 1px;
    z-index: 2;
  }
}
.cam-mode-tabs {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 5;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 26px;
  padding: 2px;
  border-radius: 13px;
  border: 1px solid rgba(255, 255, 255, 0.55);
  background: rgba(15, 35, 40, 0.28);
  backdrop-filter: blur(8px);
  button {
    height: 22px;
    min-width: 40px;
    padding: 0 10px;
    border: none;
    border-radius: 11px;
    background: transparent;
    color: rgba(255, 255, 255, 0.88);
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    line-height: 22px;
    &.active {
      background: rgba(255, 255, 255, 0.94);
      color: $booth-primary;
    }
    &:hover:not(.active) {
      background: rgba(255, 255, 255, 0.14);
      color: #fff;
    }
  }
}
.cam-status {
  display: none;
  position: absolute;
  right: 0;
  bottom: 0;
  z-index: 6;
  height: 22px;
  padding: 0 10px 0 8px;
  border-radius: 10px 0 2px 0;
  background: $booth-primary;
  color: #fff;
  font-size: 11px;
  font-weight: 500;
  line-height: 22px;
  align-items: center;
  gap: 6px;
  pointer-events: none;
  letter-spacing: 1px;
  &::before {
    content: '';
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #fff;
    vertical-align: middle;
    margin-right: 4px;
  }
}
.cam.active .cam-status {
  display: inline-flex;
}
.cam-bar {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 3;
  padding: 8px;
  pointer-events: none;
}
::v-deep .cam-device-select {
  width: 118px;
  max-width: 118px;
  pointer-events: auto;
  .el-input__inner {
    height: 26px;
    line-height: 26px;
    padding: 0 22px 0 8px;
    font-size: 12px;
    font-weight: 500;
    color: #fff;
    border: 1px solid rgba(255, 255, 255, 0.45);
    border-radius: 13px;
    background-color: rgba(15, 35, 40, 0.32);
    backdrop-filter: blur(8px);
  }
  .el-input__suffix {
    color: #fff;
  }
  &:hover .el-input__inner,
  .el-input.is-focus .el-input__inner {
    border-color: rgba(255, 255, 255, 0.7);
    background-color: rgba(15, 35, 40, 0.42);
  }
}
.cam-frame {
  flex: 1;
  min-height: 0;
  background: #eef2f6;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.cam-frame-inner {
  position: relative;
  width: 100%;
  height: 100%;
  aspect-ratio: 16 / 9;
  max-width: 100%;
  max-height: 100%;
  background: radial-gradient(circle at 30% 30%, rgba(0, 150, 136, 0.06), transparent 45%),
    #e8edf2;
  display: grid;
  place-items: center;
  overflow: hidden;
}
@supports (width: min(100%, 100cqh)) {
  .cam-frame {
    container-type: size;
  }
  .cam-frame-inner {
    width: min(100%, calc(100cqh * 16 / 9));
    height: min(100%, calc(100cqw * 9 / 16));
  }
}
.cam-shot {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  position: absolute;
  inset: 0;
}
.cam-video {
  position: absolute;
  inset: 0;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
}
.cam-video-mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.18), transparent 36%, rgba(0, 0, 0, 0.28));
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}
.cam-video-live {
  position: absolute;
  left: 8px;
  top: 42px;
  height: 20px;
  padding: 0 8px 0 7px;
  border-radius: 10px;
  background: rgba(245, 108, 108, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.35);
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.5px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  &::before {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #fff;
    animation: cam-live-blink 1.2s ease-in-out infinite;
  }
}
@keyframes cam-live-blink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.35;
  }
}
.cam-video-play {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.9);
  background: rgba(0, 150, 136, 0.55);
  position: relative;
  &::after {
    content: '';
    position: absolute;
    left: 13px;
    top: 10px;
    border-style: solid;
    border-width: 7px 0 7px 11px;
    border-color: transparent transparent transparent #fff;
  }
}
.cam-video-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #909399;
  font-size: 12px;
}
.cam-icon {
  width: 54px;
  height: 40px;
  border: 2px solid #c0c8d4;
  border-radius: 6px;
  position: relative;
  opacity: 0.85;
  &::before {
    content: '';
    position: absolute;
    inset: 8px 14px;
    border: 2px solid #c0c8d4;
    border-radius: 50%;
  }
  &::after {
    content: '';
    position: absolute;
    right: -10px;
    top: 12px;
    width: 10px;
    height: 14px;
    border: 2px solid #c0c8d4;
    border-left: none;
    border-radius: 0 4px 4px 0;
  }
}
.cam-empty {
  font-size: 12px;
  color: #a0a8b4;
}
.plate-tag {
  position: absolute;
  left: 8px;
  bottom: 8px;
  height: 22px;
  padding: 0 10px;
  border-radius: 11px;
  background: rgba(0, 150, 136, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.4);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 1px;
  line-height: 20px;
  z-index: 2;
  backdrop-filter: blur(8px);
}
.deal-panel {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.deal-device {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #fafafa;
  border-bottom: 1px solid #ebeef5;
}
.deal-device-label {
  color: #909399;
  font-size: 13px;
  flex-shrink: 0;
}
.deal-device-name {
  color: #303133;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.5px;
}
.deal-row {
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  min-height: 168px;
  max-height: 200px;
  overflow: hidden;
}
.deal-left {
  border-right: 1px solid #ebeef5;
  min-height: 0;
  overflow: hidden;
}
.deal-right {
  min-height: 0;
  overflow: hidden;
}
.info-box {
  padding: 8px 12px;
  height: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.kv-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px 14px;
  align-content: start;
  overflow: hidden;
}
.kv {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 8px;
  align-items: center;
  font-size: 13px;
  min-height: 28px;
  .k {
    color: #909399;
  }
  .v {
    color: #303133;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    &.em {
      color: #e6a23c;
      font-weight: 600;
    }
  }
}
.amount-box {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 0;
}
.amount-label {
  color: #909399;
  font-size: 14px;
}
.amount-value {
  font-size: 32px;
  font-weight: 700;
  color: #f56c6c;
  letter-spacing: 1px;
  line-height: 1.1;
  &.zero {
    color: #67c23a;
  }
}
.deal-actions {
  flex-shrink: 0;
  display: flex;
  gap: 12px;
  justify-content: center;
  padding-top: 8px;
  border-top: 1px solid #ebeef5;
  margin-top: 8px;
}
@media (max-width: 1400px) {
  .booth-grid {
    grid-template-columns: 340px minmax(0, 1fr);
  }
  .video-grid.layout-8 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
::v-deep .booth-btn-lg {
  min-width: 96px;
  height: 36px;
  padding: 0 14px;
  font-size: 14px;
  font-weight: 600;
  margin-left: 0 !important;
}
</style>
