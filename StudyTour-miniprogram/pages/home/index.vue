<template>
  <view class="page">
    <view class="glow" />

    <!-- 状态栏 + 自定义导航 -->
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />
    <view class="topbar">
      <view class="brand-mark" />
      <text class="topbar-title">首页</text>
    </view>

    <!-- 轮播 -->
    <view class="swiper-wrap">
      <swiper class="swiper" indicator-dots autoplay circular :interval="3000"
              indicator-color="rgba(255,255,255,0.5)" indicator-active-color="#fff">
        <swiper-item v-for="(item, i) in banners" :key="i" @click="goDetail(item.id)">
          <image :src="item.imageUrl" class="swiper-img" mode="aspectFill" />
        </swiper-item>
        <swiper-item v-if="banners.length === 0">
          <view class="swiper-placeholder">
            <text class="swiper-ph-text">研学之旅，从这里开始</text>
          </view>
        </swiper-item>
      </swiper>
    </view>

    <!-- 活动列表 -->
    <view class="section">
      <view class="section-head">
        <view class="section-bar" />
        <text class="section-title">最新活动</text>
      </view>

      <view v-if="loading" class="empty">加载中...</view>

      <view v-for="item in activities" :key="item.id" class="card" @click="goDetail(item.id)">
        <view class="card-header">
          <text class="card-title">{{ item.title }}</text>
          <view class="tag" :class="statusClass(item.status)">{{ statusText(item.status) }}</view>
        </view>
        <view class="card-meta">
          <view class="meta-item">
            <text class="meta-text">{{ formatTime(item.startTime) }}</text>
          </view>
          <view class="meta-divider" />
          <view class="meta-item">
            <text class="meta-text">{{ item.participantCount || 0 }} 人参与</text>
          </view>
        </view>
        <view class="card-action">
          <text class="action-text">查看详情</text>
          <text class="card-arrow">›</text>
        </view>
      </view>

      <view v-if="!loading && activities.length === 0" class="empty">暂无活动</view>
    </view>
  </view>
</template>

<script>
import { get } from '@/utils/request.js'

export default {
  data() {
    return { banners: [], activities: [], loading: true, page: 0, statusBarHeight: 0 }
  },
  onLoad() {
    this.statusBarHeight = uni.getWindowInfo().statusBarHeight || 0
  },
  onShow() {
    this.page = 0
    this.fetchActivities()
  },
  onPullDownRefresh() { this.page = 0; this.activities = []; this.fetchActivities() },
  onReachBottom() { this.page++; this.fetchActivities() },
  methods: {
    async fetchActivities() {
      this.loading = true
      try {
        const [activitiesRes, bannersRes] = await Promise.all([
          get('/api/activities', { page: this.page, size: 10 }),
          this.page === 0 ? get('/api/activities/banners') : Promise.resolve(null)
        ])
        this.activities = this.page === 0 ? activitiesRes.data.content : [...this.activities, ...activitiesRes.data.content]
        if (bannersRes) this.banners = bannersRes.data
      } finally {
        this.loading = false
        uni.stopPullDownRefresh()
      }
    },
    goDetail(id) { uni.navigateTo({ url: `/pages/activity-detail/index?id=${id}` }) },
    formatTime(t) { return t ? t.substring(0, 10) : '' },
    statusText(s) { return { 0: '未开始', 1: '进行中', 2: '已结束' }[s] || '' },
    statusClass(s) { return { 0: 'tag-gray', 1: 'tag-blue', 2: 'tag-green' }[s] || '' }
  }
}
</script>

<style>
.page { background: #f5f6fa; min-height: 100vh; position: relative; overflow: hidden; }

/* 右上柔光 */
.glow {
  position: absolute; width: 600rpx; height: 600rpx;
  right: -240rpx; top: -240rpx;
  background: radial-gradient(circle, rgba(91,156,246,0.16) 0%, rgba(91,156,246,0) 70%);
  border-radius: 50%; pointer-events: none;
}

.status-bar { width: 100%; position: relative; z-index: 1; }

/* 自定义导航 */
.topbar {
  display: flex; align-items: center;
  padding: 20rpx 40rpx;
  position: relative; z-index: 1;
}
.brand-mark {
  width: 8rpx; height: 32rpx; background: #5B9CF6;
  border-radius: 4rpx; margin-right: 16rpx;
}
.topbar-title {
  font-size: 32rpx; font-weight: 700; color: #111;
  letter-spacing: 2rpx;
}

/* 轮播 */
.swiper-wrap { padding: 0 32rpx; position: relative; z-index: 1; }
.swiper { width: 100%; height: 320rpx; border-radius: 24rpx; overflow: hidden; }
.swiper-img { width: 100%; height: 320rpx; }
.swiper-placeholder {
  width: 100%; height: 320rpx;
  background: linear-gradient(135deg, #5B9CF6, #3B82F6);
  display: flex; align-items: center; justify-content: center;
}
.swiper-ph-text { color: #fff; font-size: 32rpx; font-weight: 600; letter-spacing: 4rpx; }

/* 区块 */
.section { padding: 40rpx 32rpx 40rpx; position: relative; z-index: 1; }
.section-head { display: flex; align-items: center; margin-bottom: 24rpx; }
.section-bar { width: 6rpx; height: 28rpx; background: #5B9CF6; border-radius: 3rpx; margin-right: 14rpx; }
.section-title { font-size: 32rpx; font-weight: 700; color: #111; letter-spacing: 1rpx; }

/* 卡片 */
.card {
  background: #fff; border-radius: 24rpx; margin-bottom: 20rpx;
  padding: 32rpx 28rpx; position: relative;
  box-shadow: 0 4rpx 24rpx rgba(91,156,246,0.06);
}

.card-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16rpx; margin-bottom: 20rpx; }
.card-title { font-size: 32rpx; font-weight: 700; color: #111; flex: 1; line-height: 1.4; }

.tag { font-size: 22rpx; padding: 6rpx 18rpx; border-radius: 100rpx; flex-shrink: 0; font-weight: 500; }
.tag-blue  { background: #eef0fd; color: #5B9CF6; }
.tag-green { background: #f0faf4; color: #0a9960; }
.tag-gray  { background: #f5f5f5; color: #aaa; }

.card-meta { display: flex; align-items: center; gap: 20rpx; padding: 16rpx 20rpx; background: #f7f9fc; border-radius: 14rpx; margin-bottom: 20rpx; }
.meta-item { display: flex; align-items: center; gap: 8rpx; }
.meta-icon { font-size: 22rpx; }
.meta-text { font-size: 24rpx; color: #555; }
.meta-divider { width: 1rpx; height: 22rpx; background: #d8dde8; }

.card-action {
  display: flex; justify-content: space-between; align-items: center;
  padding-top: 18rpx; border-top: 1rpx dashed #eef0f5;
}
.action-text { font-size: 26rpx; color: #5B9CF6; font-weight: 600; }
.card-arrow { font-size: 32rpx; color: #5B9CF6; font-weight: 600; }

.empty { text-align: center; color: #bbb; padding: 80rpx 0; font-size: 28rpx; }
</style>
