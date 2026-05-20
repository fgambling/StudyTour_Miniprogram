<template>
  <view class="page">
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />
    <view class="topbar">
      <view class="back-btn" @click="uni.navigateBack()">←</view>
      <text class="topbar-title">我的任务</text>
    </view>

    <view class="pill-tabs">
      <view class="pill" :class="{ active: tab === 'all' }"       @click="tab = 'all'">全部</view>
      <view class="pill" :class="{ active: tab === 'accepted' }"  @click="tab = 'accepted'">已接单</view>
      <view class="pill" :class="{ active: tab === 'completed' }" @click="tab = 'completed'">已完成</view>
    </view>

    <view class="list">
      <view v-for="order in filteredOrders" :key="order.id" class="card" @click="openDetail(order)">
        <view class="card-top">
          <text class="task-title">{{ order.task?.title || '任务已删除' }}</text>
          <view class="status-tag" :class="orderStatusClass(order.status)">{{ orderStatusText(order.status) }}</view>
        </view>
        <view class="card-info">
          <text class="info-item">¥{{ order.task?.commission || 0 }}</text>
          <text class="info-sep">·</text>
          <text class="info-item">接单时间：{{ formatTime(order.createdAt) }}</text>
        </view>
      </view>
      <view v-if="filteredOrders.length === 0" class="empty">暂无相关任务</view>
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
              <text class="detail-val">{{ current.task?.title }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">状态</text>
              <view class="status-tag" :class="orderStatusClass(current.status)">{{ orderStatusText(current.status) }}</view>
            </view>
            <view class="detail-row">
              <text class="detail-label">佣金</text>
              <text class="detail-val commission-text">¥{{ current.task?.commission }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">发布日期</text>
              <text class="detail-val">{{ formatTime(current.task?.publishTime) }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">接单时间</text>
              <text class="detail-val">{{ formatTime(current.createdAt) }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">最低等级</text>
              <text class="detail-val">{{ levelMap[current.task?.requiredLevel] || '青铜' }}</text>
            </view>
            <view v-if="current.task?.description" class="detail-desc-block">
              <text class="detail-label">任务详情</text>
              <text class="detail-desc-text">{{ current.task.description }}</text>
            </view>
            <view v-if="current.reviewNote" class="detail-desc-block">
              <text class="detail-label">审核备注</text>
              <text class="detail-desc-text">{{ current.reviewNote }}</text>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script>
import { get } from '@/utils/request.js'

const levelMap = { 1: '青铜', 2: '黄金', 3: '钻石', 4: '荣耀', 5: '王者' }

export default {
  data() {
    return { statusBarHeight: 0, tab: 'all', orders: [], showDetail: false, current: {} }
  },
  computed: {
    levelMap() { return levelMap },
    filteredOrders() {
      if (this.tab === 'all')       return this.orders
      if (this.tab === 'accepted')  return this.orders.filter(o => o.status === 0 || o.status === 1)
      if (this.tab === 'completed') return this.orders.filter(o => o.status === 1 || o.status === 2)
      return this.orders
    }
  },
  onLoad() {
    this.statusBarHeight = uni.getWindowInfo().statusBarHeight || 0
    this.fetchOrders()
  },
  methods: {
    async fetchOrders() {
      const res = await get('/api/tasks/my-orders', { page: 0, size: 100 })
      this.orders = res.data.content
    },
    openDetail(order) {
      this.current = order
      this.showDetail = true
    },
    orderStatusText(s) { return { 0: '进行中', 1: '待审核', 2: '已完成', 3: '已拒绝' }[s] || '未知' },
    orderStatusClass(s) { return { 0: 'tag-blue', 1: 'tag-yellow', 2: 'tag-green', 3: 'tag-gray' }[s] || 'tag-gray' },
    formatTime(t) { return t ? t.substring(0, 10) : '-' }
  }
}
</script>

<style>
.page { background: #f5f6fa; min-height: 100vh; padding-bottom: 60rpx; }
.status-bar { width: 100%; background: #fff; }
.topbar { display: flex; align-items: center; padding: 20rpx 40rpx; background: #fff; border-bottom: 1rpx solid #f4f5f9; }
.back-btn { width: 64rpx; height: 64rpx; border-radius: 50%; background: #eef4ff; color: #5B9CF6; font-size: 32rpx; font-weight: 600; display: flex; align-items: center; justify-content: center; margin-right: 20rpx; }
.topbar-title { font-size: 32rpx; font-weight: 700; color: #111; letter-spacing: 2rpx; }

.pill-tabs { display: flex; gap: 16rpx; padding: 32rpx 32rpx 16rpx; }
.pill { padding: 14rpx 32rpx; font-size: 26rpx; background: #fff; color: #666; border-radius: 50rpx; font-weight: 500; }
.pill.active { background: #5B9CF6; color: #fff; font-weight: 700; box-shadow: 0 4rpx 14rpx rgba(91,156,246,0.3); }

.list { padding: 8rpx 32rpx 40rpx; }
.card { background: #fff; border-radius: 20rpx; padding: 28rpx; margin-bottom: 20rpx; box-shadow: 0 4rpx 20rpx rgba(91,156,246,0.06); }
.card-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16rpx; }
.task-title { font-size: 30rpx; font-weight: 700; color: #111; flex: 1; margin-right: 20rpx; line-height: 1.4; }
.status-tag { font-size: 22rpx; padding: 6rpx 16rpx; border-radius: 20rpx; flex-shrink: 0; }
.tag-blue   { background: #eef4ff; color: #5B9CF6; }
.tag-yellow { background: #FFFBEB; color: #F59E0B; }
.tag-green  { background: #F0FDF4; color: #34D399; }
.tag-gray   { background: #f5f5f5; color: #aaa; }
.card-info { display: flex; align-items: center; gap: 12rpx; }
.info-item { font-size: 24rpx; color: #888; }
.info-sep { font-size: 22rpx; color: #ccc; }
.empty { text-align: center; color: #bbb; padding: 80rpx 0; font-size: 28rpx; }

/* 弹窗 */
.overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.45); display: flex; align-items: flex-end; z-index: 100; }
.modal { width: 100%; background: #fff; border-radius: 32rpx 32rpx 0 0; }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: 40rpx 40rpx 24rpx; border-bottom: 1rpx solid #f4f5f9; }
.modal-title { font-size: 34rpx; font-weight: 700; color: #111; }
.modal-close { width: 56rpx; height: 56rpx; border-radius: 50%; background: #f5f6fa; color: #999; font-size: 26rpx; display: flex; align-items: center; justify-content: center; }
.detail-scroll { max-height: 70vh; }
.detail-body { padding: 24rpx 40rpx 60rpx; }
.detail-row { display: flex; align-items: center; justify-content: space-between; padding: 20rpx 0; border-bottom: 1rpx solid #f4f5f9; }
.detail-label { font-size: 26rpx; color: #aaa; flex-shrink: 0; margin-right: 24rpx; }
.detail-val { font-size: 28rpx; color: #111; font-weight: 500; text-align: right; }
.commission-text { color: #5B9CF6; font-size: 32rpx; font-weight: 700; }
.detail-desc-block { padding: 24rpx 0; border-bottom: 1rpx solid #f4f5f9; }
.detail-desc-text { font-size: 28rpx; color: #444; line-height: 1.8; display: block; margin-top: 12rpx; }
</style>
