<template>
  <view class="page">
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />
    <view class="topbar">
      <view class="back-btn" @click="uni.navigateBack()">←</view>
      <text class="topbar-title">{{ pageTitle }}</text>
    </view>

    <view v-if="content" class="content-card">
      <rich-text :nodes="content" />
    </view>
    <view v-else class="empty">加载中...</view>
  </view>
</template>

<script>
import { get } from '@/utils/request.js'

const titleMap = {
  privacy_policy: '隐私协议',
  user_agreement: '用户政策'
}

export default {
  data() {
    return { statusBarHeight: 0, type: '', content: '' }
  },
  computed: {
    pageTitle() { return titleMap[this.type] || '内容' }
  },
  onLoad({ type }) {
    this.type = type
    this.statusBarHeight = uni.getWindowInfo().statusBarHeight || 0
    this.fetchContent()
  },
  methods: {
    async fetchContent() {
      const res = await get(`/api/public/${this.type}`)
      this.content = res.data?.content || '暂无内容'
    }
  }
}
</script>

<style>
.page { background: #f5f6fa; min-height: 100vh; padding-bottom: 60rpx; }
.status-bar { width: 100%; background: #fff; }
.topbar { display: flex; align-items: center; padding: 20rpx 40rpx; background: #fff; border-bottom: 1rpx solid #f4f5f9; }
.back-btn { width: 64rpx; height: 64rpx; border-radius: 50%; background: #eef4ff; color: #5B9CF6; font-size: 32rpx; font-weight: 600; display: flex; align-items: center; justify-content: center; margin-right: 20rpx; }
.topbar-title { font-size: 32rpx; font-weight: 700; color: #111; letter-spacing: 2rpx; }
.content-card { background: #fff; margin: 32rpx; border-radius: 20rpx; padding: 36rpx; box-shadow: 0 4rpx 20rpx rgba(91,156,246,0.06); font-size: 28rpx; color: #444; line-height: 1.8; }
.empty { text-align: center; color: #bbb; padding: 80rpx 0; font-size: 28rpx; }
</style>
