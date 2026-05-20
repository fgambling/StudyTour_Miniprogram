<template>
  <view class="page">
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />
    <view class="topbar">
      <view class="back-btn" @click="uni.navigateBack()">←</view>
      <text class="topbar-title">钱包</text>
    </view>

    <!-- 余额卡 -->
    <view class="balance-card">
      <view class="balance-glow" />
      <text class="balance-label">可用余额</text>
      <text class="balance-val">¥{{ userInfo.balance || '0.00' }}</text>
      <button class="btn-withdraw" @click="showModal = true">申请提现</button>
    </view>

    <!-- 提现记录 -->
    <view class="section-head">
      <view class="section-bar" />
      <text class="section-title">提现记录</text>
    </view>

    <view v-if="records.length === 0" class="empty">暂无提现记录</view>
    <view v-for="r in records" :key="r.id" class="record-card">
      <view class="record-info">
        <text class="record-amount">-¥{{ r.amount }}</text>
        <text class="record-time">{{ formatTime(r.createdAt) }}</text>
      </view>
      <view class="record-status" :class="statusClass(r.status)">{{ statusText(r.status) }}</view>
    </view>

    <!-- 提现弹窗 -->
    <view v-if="showModal" class="overlay">
      <view class="modal">
        <text class="modal-title">申请提现</text>
        <text class="modal-sub">可用余额 ¥{{ userInfo.balance }}</text>
        <view class="modal-field">
          <input class="modal-input" v-model="amount" type="digit" placeholder="请输入提现金额" placeholder-class="ph" />
        </view>
        <view class="modal-btns">
          <button class="btn-cancel" @click="showModal = false">取消</button>
          <button class="btn-confirm" @click="handleWithdraw" :loading="loading">确认提现</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { get, post } from '@/utils/request.js'

export default {
  data() {
    return { statusBarHeight: 0, userInfo: {}, records: [], showModal: false, amount: '', loading: false }
  },
  onLoad() {
    this.statusBarHeight = uni.getWindowInfo().statusBarHeight || 0
    this.fetchData()
  },
  methods: {
    async fetchData() {
      const [userRes, recRes] = await Promise.all([
        get('/api/user/me'),
        get('/api/withdrawals/my', { page: 0, size: 50 }).catch(() => ({ data: { content: [] } }))
      ])
      this.userInfo = userRes.data
      this.records = recRes.data.content || []
    },
    async handleWithdraw() {
      const val = parseFloat(this.amount)
      if (!val || val <= 0) return uni.showToast({ title: '请输入有效金额', icon: 'none' })
      this.loading = true
      try {
        await post('/api/withdrawals/apply', { amount: val })
        uni.showToast({ title: '申请成功', icon: 'success' })
        this.showModal = false
        this.amount = ''
        this.fetchData()
      } catch (e) {
        // toast 已由 request.js 显示
      } finally { this.loading = false }
    },
    statusText(s) { return { 0: '审核中', 1: '已通过', 2: '已拒绝' }[s] || '-' },
    statusClass(s) { return { 0: 'tag-gray', 1: 'tag-green', 2: 'tag-red' }[s] || 'tag-gray' },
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

.balance-card { margin: 32rpx 32rpx 0; background: linear-gradient(135deg, #5B9CF6, #3B82F6); border-radius: 28rpx; padding: 48rpx 40rpx; position: relative; overflow: hidden; box-shadow: 0 12rpx 32rpx rgba(91,156,246,0.3); }
.balance-glow { position: absolute; width: 300rpx; height: 300rpx; right: -80rpx; top: -80rpx; background: radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 70%); border-radius: 50%; }
.balance-label { color: rgba(255,255,255,0.8); font-size: 26rpx; display: block; }
.balance-val { color: #fff; font-size: 80rpx; font-weight: 700; display: block; margin: 12rpx 0 40rpx; line-height: 1; }
.btn-withdraw { background: #fff; color: #5B9CF6; border-radius: 14rpx; height: 80rpx; line-height: 80rpx; font-size: 28rpx; font-weight: 700; width: 240rpx; border: none; }

.section-head { display: flex; align-items: center; padding: 40rpx 32rpx 16rpx; }
.section-bar { width: 6rpx; height: 26rpx; background: #5B9CF6; border-radius: 3rpx; margin-right: 14rpx; }
.section-title { font-size: 28rpx; font-weight: 700; color: #111; }

.record-card { background: #fff; margin: 0 32rpx 16rpx; border-radius: 16rpx; padding: 28rpx 32rpx; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04); }
.record-amount { font-size: 36rpx; font-weight: 700; color: #111; display: block; }
.record-time { font-size: 22rpx; color: #aaa; display: block; margin-top: 4rpx; }
.record-status { font-size: 24rpx; padding: 8rpx 20rpx; border-radius: 20rpx; }
.tag-gray  { background: #f5f5f5; color: #999; }
.tag-green { background: #F0FDF4; color: #34D399; }
.tag-red   { background: #FFF1F2; color: #F87171; }

.overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.45); display: flex; align-items: flex-end; z-index: 100; }
.modal { width: 100%; background: #fff; border-radius: 28rpx 28rpx 0 0; padding: 48rpx 40rpx 60rpx; }
.modal-title { font-size: 36rpx; font-weight: 700; color: #111; display: block; margin-bottom: 8rpx; }
.modal-sub { font-size: 24rpx; color: #aaa; display: block; margin-bottom: 36rpx; }
.modal-field { background: #f5f6fa; border-radius: 14rpx; padding: 24rpx 28rpx; margin-bottom: 32rpx; }
.modal-input { width: 100%; font-size: 32rpx; color: #111; height: 60rpx; }
.ph { color: #ccc; }
.modal-btns { display: flex; gap: 24rpx; }
.btn-cancel { flex: 1; background: #f5f6fa; color: #555; border-radius: 14rpx; height: 88rpx; line-height: 88rpx; font-size: 30rpx; border: none; }
.btn-confirm { flex: 1; background: #5B9CF6; color: #fff; border-radius: 14rpx; height: 88rpx; line-height: 88rpx; font-size: 30rpx; font-weight: 600; border: none; }
.empty { text-align: center; color: #bbb; padding: 80rpx 0; font-size: 28rpx; }
</style>
