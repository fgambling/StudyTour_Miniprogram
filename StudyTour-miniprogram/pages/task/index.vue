<template>
  <view class="page">
    <view class="glow" />

    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />
    <view class="topbar">
      <view class="brand-mark" />
      <text class="topbar-title">任务</text>
    </view>

    <!-- 等级卡 -->
    <view class="level-card">
      <text class="level-tag">当前等级</text>
      <text class="level-name">{{ levelName }}</text>
      <text class="level-tip">满足等级要求即可接单</text>
    </view>

    <!-- Tab 切换 -->
    <view class="tabs">
      <view
        v-for="(tab, i) in tabList" :key="i"
        class="tab-item" :class="{ 'tab-active': activeTab === i }"
        @click="activeTab = i"
      >{{ tab }}</view>
    </view>

    <!-- 可接任务 -->
    <view v-if="activeTab === 0" class="section">
      <view v-for="item in availableTasks" :key="item.id" class="card">
        <view class="card-top">
          <text class="task-title">{{ item.title }}</text>
          <text class="commission">¥{{ item.commission }}</text>
        </view>
        <view class="info-grid">
          <view class="info-item"><text class="info-key">发布</text><text class="info-val">{{ formatTime(item.publishTime) }}</text></view>
          <view class="info-item"><text class="info-key">人数</text><text class="info-val">{{ item.acceptedCount }}/{{ item.requiredCount || '不限' }}</text></view>
          <view class="info-item"><text class="info-key">等级</text><text class="info-val">{{ levelMap[item.requiredLevel] || '青铜' }}</text></view>
        </view>
        <view class="card-footer">
          <view class="detail-btn" @click="openDetail(item, null)">查看详情</view>
          <button class="btn-accept" @click="handleAccept(item.id)" :loading="loadingId === item.id">接单</button>
        </view>
      </view>
      <view v-if="availableTasks.length === 0" class="empty">暂无可接任务</view>
    </view>

    <!-- 进行中任务 -->
    <view v-if="activeTab === 1" class="section">
      <view v-for="item in activeOrders" :key="item.id" class="card">
        <view class="card-top">
          <text class="task-title">{{ item.task?.title }}</text>
          <text class="commission">¥{{ item.task?.commission }}</text>
        </view>
        <view class="info-grid">
          <view class="info-item"><text class="info-key">接单时间</text><text class="info-val">{{ formatTime(item.createdAt) }}</text></view>
          <view class="info-item"><text class="info-key">等级</text><text class="info-val">{{ levelMap[item.task?.requiredLevel] || '青铜' }}</text></view>
        </view>
        <view class="card-footer">
          <view class="detail-btn" @click="openDetail(item.task, item)">查看详情</view>
          <view class="btn-done" @click="openSubmit(item)">完成任务</view>
        </view>
      </view>
      <view v-if="activeOrders.length === 0" class="empty">暂无进行中任务</view>
    </view>

    <!-- 已完成任务 -->
    <view v-if="activeTab === 2" class="section">
      <view v-for="item in doneOrders" :key="item.id" class="card">
        <view class="card-top">
          <text class="task-title">{{ item.task?.title }}</text>
          <text class="commission">¥{{ item.task?.commission }}</text>
        </view>
        <view class="info-grid">
          <view class="info-item"><text class="info-key">完成时间</text><text class="info-val">{{ formatTime(item.updatedAt) }}</text></view>
          <view class="info-item"><text class="info-key">等级</text><text class="info-val">{{ levelMap[item.task?.requiredLevel] || '青铜' }}</text></view>
        </view>
        <view class="card-footer">
          <view class="tag tag-green">已完成</view>
          <view class="detail-btn" @click="openDetail(item.task, item)">查看详情</view>
        </view>
      </view>
      <view v-if="doneOrders.length === 0" class="empty">暂无已完成任务</view>
    </view>

    <!-- 任务详情弹窗 -->
    <view v-if="showDetail" class="overlay" @click.self="showDetail = false">
      <view class="modal">
        <view class="modal-header">
          <text class="modal-title">任务详情</text>
          <view class="modal-close" @click="showDetail = false">✕</view>
        </view>
        <scroll-view scroll-y class="detail-scroll">
          <view class="detail-body">
            <view class="detail-row">
              <text class="detail-label">任务名称</text>
              <text class="detail-val">{{ detailTask.title }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">佣金</text>
              <text class="detail-val commission-text">¥{{ detailTask.commission }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">发布日期</text>
              <text class="detail-val">{{ formatTime(detailTask.publishTime) }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">人数要求</text>
              <text class="detail-val">{{ detailTask.requiredCount || '不限' }}人</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">最低等级</text>
              <text class="detail-val">{{ levelMap[detailTask.requiredLevel] || '青铜' }}</text>
            </view>
            <view v-if="detailTask.description" class="detail-desc-block">
              <text class="detail-label">任务详情</text>
              <text class="detail-desc-text">{{ detailTask.description }}</text>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- 提交凭证弹窗 -->
    <view v-if="showSubmit" class="overlay">
      <view class="modal">
        <view class="modal-header">
          <text class="modal-title">提交完成凭证</text>
          <view class="modal-close" @click="closeSubmit">✕</view>
        </view>

        <view class="modal-body">
          <text class="field-label">备注</text>
          <textarea
            class="field-textarea"
            v-model="submitForm.remark"
            placeholder="请输入完成说明（选填）"
            placeholder-class="ph"
            maxlength="200"
          />

          <text class="field-label" style="margin-top:28rpx">凭证图片（最多9张）</text>
          <view class="img-grid">
            <view v-for="(url, i) in submitForm.imagePaths" :key="i" class="img-cell">
              <image :src="url" class="preview-img" mode="aspectFill" />
              <view class="img-del" @click="removeImage(i)">✕</view>
            </view>
            <view v-if="submitForm.imagePaths.length < 9" class="img-cell img-add" @click="chooseImage">
              <text class="img-plus">+</text>
            </view>
          </view>
        </view>

        <button class="btn-submit" @click="handleSubmit" :loading="submitting">提交</button>
      </view>
    </view>
  </view>
</template>

<script>
import { get, post } from '@/utils/request.js'

const BASE_URL = 'http://localhost:8080'
const levelMap = { 1: '青铜', 2: '黄金', 3: '钻石', 4: '荣耀', 5: '王者' }

export default {
  data() {
    return {
      tasks: [], orders: [], loadingId: null,
      userLevel: 1, statusBarHeight: 0,
      activeTab: 0,
      tabList: ['可接任务', '进行中', '已完成'],
      showDetail: false,
      detailTask: {},
      showSubmit: false,
      currentOrder: null,
      submitForm: { remark: '', imagePaths: [] },
      submitting: false
    }
  },
  computed: {
    levelName() { return levelMap[this.userLevel] || '青铜' },
    levelMap() { return levelMap },
    acceptedTaskIds() { return this.orders.map(o => o.task?.id) },
    availableTasks() {
      return this.tasks.filter(t => t.status === 1 && !this.acceptedTaskIds.includes(t.id))
    },
    activeOrders() { return this.orders.filter(o => o.status === 0) },
    doneOrders() { return this.orders.filter(o => o.status === 1 || o.status === 2) }
  },
  onLoad() {
    this.statusBarHeight = uni.getWindowInfo().statusBarHeight || 0
  },
  onShow() {
    if (!uni.getStorageSync('token')) {
      uni.reLaunch({ url: '/pages/login/index' })
      return
    }
    this.init()
  },
  onPullDownRefresh() { this.init() },
  methods: {
    async init() {
      const userInfo = JSON.parse(uni.getStorageSync('userInfo') || '{}')
      this.userLevel = userInfo.level || 1
      try {
        const [tasksRes, ordersRes] = await Promise.all([
          get('/api/tasks', { page: 0, size: 50 }),
          get('/api/tasks/my-orders', { page: 0, size: 100 })
        ])
        this.tasks = tasksRes.data.content
        this.orders = ordersRes.data.content
      } catch (e) {}
      finally { uni.stopPullDownRefresh() }
    },

    async handleAccept(id) {
      this.loadingId = id
      try {
        await post(`/api/tasks/${id}/accept`)
        uni.showToast({ title: '接单成功', icon: 'success' })
        await this.init()
      } catch (e) {
      } finally {
        this.loadingId = null
      }
    },

    openDetail(task, order) {
      this.detailTask = task || {}
      this.showDetail = true
    },

    openSubmit(order) {
      this.currentOrder = order
      this.submitForm = { remark: '', imagePaths: [] }
      this.showSubmit = true
    },

    closeSubmit() {
      this.showSubmit = false
      this.currentOrder = null
    },

    chooseImage() {
      const remaining = 9 - this.submitForm.imagePaths.length
      uni.chooseImage({
        count: remaining,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: ({ tempFilePaths }) => {
          this.submitForm.imagePaths = [...this.submitForm.imagePaths, ...tempFilePaths]
        }
      })
    },

    removeImage(index) {
      this.submitForm.imagePaths.splice(index, 1)
    },

    uploadOne(filePath) {
      return new Promise((resolve, reject) => {
        const token = uni.getStorageSync('token')
        uni.uploadFile({
          url: BASE_URL + '/api/upload/image',
          filePath,
          name: 'file',
          header: { Authorization: `Bearer ${token}` },
          success: (res) => {
            const data = JSON.parse(res.data)
            if (data.code === 200) resolve(data.data)
            else reject(new Error('上传失败'))
          },
          fail: () => reject(new Error('上传失败'))
        })
      })
    },

    async handleSubmit() {
      this.submitting = true
      try {
        const urls = []
        for (const path of this.submitForm.imagePaths) {
          const url = await this.uploadOne(path)
          urls.push(url)
        }
        await post(`/api/tasks/orders/${this.currentOrder.id}/submit-proof`, {
          proofImageUrl: urls.join(','),
          remark: this.submitForm.remark
        })
        uni.showToast({ title: '提交成功，等待审核', icon: 'success' })
        this.closeSubmit()
        await this.init()
      } catch (e) {
        uni.showToast({ title: e.message || '提交失败', icon: 'none' })
      } finally {
        this.submitting = false
      }
    },

    formatTime(t) { return t ? t.substring(0, 10) : '-' }
  }
}
</script>

<style>
.page { background: #f5f6fa; min-height: 100vh; position: relative; overflow: hidden; }

.glow {
  position: absolute; width: 600rpx; height: 600rpx;
  right: -240rpx; top: -240rpx;
  background: radial-gradient(circle, rgba(91,156,246,0.16) 0%, rgba(91,156,246,0) 70%);
  border-radius: 50%; pointer-events: none;
}

.status-bar { width: 100%; position: relative; z-index: 1; }
.topbar { display: flex; align-items: center; padding: 20rpx 40rpx; position: relative; z-index: 1; }
.brand-mark { width: 8rpx; height: 32rpx; background: #5B9CF6; border-radius: 4rpx; margin-right: 16rpx; }
.topbar-title { font-size: 32rpx; font-weight: 700; color: #111; letter-spacing: 2rpx; }

/* 等级卡 */
.level-card {
  margin: 24rpx 32rpx 0;
  background: linear-gradient(135deg, #5B9CF6, #3B82F6);
  border-radius: 24rpx; padding: 36rpx 40rpx;
  box-shadow: 0 12rpx 32rpx rgba(91,156,246,0.25);
  position: relative; z-index: 1;
}
.level-tag { color: rgba(255,255,255,0.7); font-size: 22rpx; display: block; letter-spacing: 2rpx; }
.level-name { color: #fff; font-size: 48rpx; font-weight: 700; display: block; margin-top: 8rpx; letter-spacing: 3rpx; }
.level-tip { color: rgba(255,255,255,0.6); font-size: 22rpx; display: block; margin-top: 6rpx; }

/* Tab */
.tabs { display: flex; margin: 28rpx 32rpx 0; background: #fff; border-radius: 20rpx; padding: 8rpx; box-shadow: 0 4rpx 16rpx rgba(91,156,246,0.06); position: relative; z-index: 1; }
.tab-item { flex: 1; text-align: center; padding: 16rpx 0; font-size: 28rpx; color: #999; border-radius: 14rpx; }
.tab-active { background: #5B9CF6; color: #fff; font-weight: 600; }

/* 列表 */
.section { padding: 24rpx 32rpx 60rpx; position: relative; z-index: 1; }

/* 任务卡 */
.card { background: #fff; border-radius: 20rpx; padding: 28rpx; margin-bottom: 20rpx; box-shadow: 0 4rpx 24rpx rgba(91,156,246,0.06); }
.card-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20rpx; }
.task-title { font-size: 32rpx; font-weight: 700; color: #111; flex: 1; margin-right: 20rpx; line-height: 1.4; }
.commission { font-size: 38rpx; color: #5B9CF6; font-weight: 700; flex-shrink: 0; }

.info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14rpx; margin-bottom: 18rpx; }
.info-item { display: flex; align-items: center; gap: 10rpx; }
.info-key { font-size: 22rpx; color: #aaa; }
.info-val { font-size: 24rpx; color: #555; }

.card-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1rpx solid #f4f5f9; padding-top: 18rpx; }

.tag { font-size: 22rpx; padding: 6rpx 18rpx; border-radius: 24rpx; }
.tag-blue  { background: #eef0fd; color: #5B9CF6; }
.tag-green { background: #f0faf4; color: #0a9960; }
.tag-gray  { background: #f5f5f5; color: #aaa; }

.detail-btn { font-size: 24rpx; color: #5B9CF6; padding: 8rpx 0; }

.btn-accept {
  background: #5B9CF6; color: #fff; border-radius: 14rpx;
  padding: 0 40rpx; height: 64rpx; line-height: 64rpx;
  font-size: 28rpx; font-weight: 600; margin: 0; border: none;
  box-shadow: 0 6rpx 16rpx rgba(91,156,246,0.25);
}

.btn-done {
  background: #f0faf4; color: #0a9960; border-radius: 14rpx;
  padding: 14rpx 32rpx; font-size: 26rpx; font-weight: 600;
}

.empty { text-align: center; color: #bbb; padding: 80rpx 0; font-size: 28rpx; }

/* 弹窗公共 */
.overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.45); display: flex; align-items: flex-end; z-index: 100; }
.modal { width: 100%; background: #fff; border-radius: 32rpx 32rpx 0 0; padding: 0 0 60rpx; }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: 40rpx 40rpx 24rpx; border-bottom: 1rpx solid #f4f5f9; }
.modal-title { font-size: 34rpx; font-weight: 700; color: #111; }
.modal-close { width: 56rpx; height: 56rpx; border-radius: 50%; background: #f5f6fa; color: #999; font-size: 26rpx; display: flex; align-items: center; justify-content: center; }

/* 详情弹窗 */
.detail-scroll { max-height: 70vh; }
.detail-body { padding: 32rpx 40rpx; }
.detail-row { display: flex; align-items: center; justify-content: space-between; padding: 20rpx 0; border-bottom: 1rpx solid #f4f5f9; }
.detail-label { font-size: 26rpx; color: #aaa; flex-shrink: 0; margin-right: 24rpx; }
.detail-val { font-size: 28rpx; color: #111; font-weight: 500; text-align: right; }
.commission-text { color: #5B9CF6; font-size: 32rpx; font-weight: 700; }
.detail-desc-block { padding: 24rpx 0; border-bottom: 1rpx solid #f4f5f9; }
.detail-desc-text { font-size: 28rpx; color: #444; line-height: 1.8; display: block; margin-top: 12rpx; }

/* 提交凭证弹窗 */
.modal-body { padding: 32rpx 40rpx 0; }
.field-label { font-size: 24rpx; color: #aaa; display: block; margin-bottom: 12rpx; }
.field-textarea { width: 100%; background: #f5f6fa; border-radius: 14rpx; padding: 24rpx 28rpx; font-size: 28rpx; color: #111; min-height: 120rpx; box-sizing: border-box; }
.ph { color: #ccc; }

.img-grid { display: flex; flex-wrap: wrap; gap: 16rpx; margin-top: 12rpx; }
.img-cell { width: 160rpx; height: 160rpx; border-radius: 16rpx; position: relative; flex-shrink: 0; }
.img-add { border: 2rpx dashed #d0d5e8; background: #f5f6fa; display: flex; align-items: center; justify-content: center; }
.img-plus { font-size: 56rpx; color: #c0c8d8; line-height: 1; }
.preview-img { width: 160rpx; height: 160rpx; border-radius: 16rpx; display: block; }
.img-del { position: absolute; top: -12rpx; right: -12rpx; width: 40rpx; height: 40rpx; border-radius: 50%; background: rgba(0,0,0,0.5); color: #fff; font-size: 20rpx; display: flex; align-items: center; justify-content: center; }

.btn-submit { margin: 40rpx 40rpx 0; width: calc(100% - 80rpx); height: 96rpx; line-height: 96rpx; background: #5B9CF6; color: #fff; border-radius: 16rpx; font-size: 30rpx; font-weight: 600; letter-spacing: 4rpx; border: none; box-shadow: 0 8rpx 24rpx rgba(91,156,246,0.3); }
</style>
