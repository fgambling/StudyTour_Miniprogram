<template>
  <view class="page">
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />
    <view class="topbar">
      <view class="back-btn" @click="uni.navigateBack()">←</view>
      <text class="topbar-title">我的活动</text>
    </view>

    <view class="pill-tabs">
      <view class="pill" :class="{ active: tab === 'all' }"   @click="tab = 'all'">全部</view>
      <view class="pill" :class="{ active: tab === 'joined' }" @click="tab = 'joined'">已参与</view>
      <view class="pill" :class="{ active: tab === 'ended' }"  @click="tab = 'ended'">已结束</view>
    </view>

    <view class="list">
      <view v-for="item in filteredList" :key="item.id" class="card"
            @click="goDetail(item.activity?.id)">
        <image v-if="item.activity?.imageUrl" :src="item.activity.imageUrl" class="card-img" mode="aspectFill" />
        <view class="card-body">
          <text class="card-title">{{ item.activity?.title || '活动已删除' }}</text>
          <view class="card-meta">
            <text class="meta-time">参与于 {{ formatTime(item.joinedAt) }}</text>
            <view class="tag" :class="actStatusClass(item.activity?.status)">{{ actStatusText(item.activity?.status) }}</view>
          </view>
        </view>
      </view>
      <view v-if="filteredList.length === 0" class="empty">暂无相关活动</view>
    </view>
  </view>
</template>

<script>
import { get } from '@/utils/request.js'

export default {
  data() {
    return { statusBarHeight: 0, tab: 'all', list: [] }
  },
  computed: {
    filteredList() {
      if (this.tab === 'all')    return this.list
      if (this.tab === 'joined') return this.list.filter(i => i.activity?.status !== 2)
      if (this.tab === 'ended')  return this.list.filter(i => i.activity?.status === 2)
      return this.list
    }
  },
  onLoad() {
    this.statusBarHeight = uni.getWindowInfo().statusBarHeight || 0
    this.fetchActivities()
  },
  methods: {
    async fetchActivities() {
      const res = await get('/api/user/activities')
      this.list = res.data
    },
    goDetail(id) { if (id) uni.navigateTo({ url: `/pages/activity-detail/index?id=${id}` }) },
    actStatusText(s) { return { 0: '未开始', 1: '进行中', 2: '已结束' }[s] || '-' },
    actStatusClass(s) { return { 0: 'tag-gray', 1: 'tag-blue', 2: 'tag-green' }[s] || 'tag-gray' },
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
.card { background: #fff; border-radius: 20rpx; margin-bottom: 24rpx; overflow: hidden; box-shadow: 0 4rpx 20rpx rgba(91,156,246,0.06); }
.card-img { width: 100%; height: 240rpx; display: block; }
.card-body { padding: 24rpx 28rpx; }
.card-title { font-size: 30rpx; font-weight: 700; color: #111; display: block; margin-bottom: 14rpx; line-height: 1.4; }
.card-meta { display: flex; align-items: center; justify-content: space-between; }
.meta-time { font-size: 22rpx; color: #aaa; }
.tag { font-size: 22rpx; padding: 4rpx 14rpx; border-radius: 20rpx; }
.tag-blue  { background: #eef4ff; color: #5B9CF6; }
.tag-green { background: #F0FDF4; color: #34D399; }
.tag-gray  { background: #f5f5f5; color: #aaa; }
.empty { text-align: center; color: #bbb; padding: 80rpx 0; font-size: 28rpx; }
</style>
