<template>
  <view class="page">
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />
    <view class="topbar">
      <view class="back-btn" @click="goBack">←</view>
      <text class="topbar-title">视频详情</text>
    </view>

    <view v-if="video">
      <video
        :src="video.videoUrl"
        class="video-player"
        :title="video.title"
        @timeupdate="onTimeUpdate"
        @ended="onEnded"
        controls
      />

      <view class="content">
        <text class="title">{{ video.title }}</text>
        <text class="time">{{ formatTime(video.createdAt) }}</text>

        <view class="progress-card">
          <view class="progress-head">
            <text class="progress-label">学习进度</text>
            <text class="progress-pct">{{ progress }}%</text>
          </view>
          <view class="progress-bar">
            <view class="progress-inner" :style="{ width: progress + '%' }" />
          </view>
        </view>

        <view class="section-head">
          <view class="section-bar" />
          <text class="section-title">视频说明</text>
        </view>
        <text class="desc">{{ video.description }}</text>
      </view>
    </view>

    <view v-if="showTip" class="tip">视频未观看完整，不计学分</view>
  </view>
</template>

<script>
import { get, post } from '@/utils/request.js'

export default {
  data() {
    return { video: null, progress: 0, showTip: false, updateTimer: null, statusBarHeight: 0 }
  },
  onLoad({ id }) {
    this.id = id
    this.statusBarHeight = uni.getWindowInfo().statusBarHeight || 0
    this.fetchVideo()
  },
  onUnload() {
    if (this.updateTimer) clearInterval(this.updateTimer)
  },
  methods: {
    goBack() { uni.navigateBack() },
    async fetchVideo() {
      const res = await get(`/api/videos/${this.id}`)
      this.video = res.data
      const progressRes = await get(`/api/videos/${this.id}/progress`)
      if (progressRes.data?.watchedSeconds && this.video.duration) {
        this.progress = Math.min(100, Math.round((progressRes.data.watchedSeconds / this.video.duration) * 100))
      }
    },
    onTimeUpdate(e) {
      const current = Math.floor(e.detail.currentTime)
      if (this.video?.duration) {
        this.progress = Math.min(100, Math.round((current / this.video.duration) * 100))
      }
      if (!this.updateTimer) {
        this.updateTimer = setInterval(() => {
          post(`/api/videos/${this.id}/progress`, { watchedSeconds: current })
        }, 10000)
      }
    },
    onEnded() {
      this.progress = 100
      post(`/api/videos/${this.id}/progress`, { watchedSeconds: this.video.duration })
      uni.showToast({ title: '观看完成，已获得学分', icon: 'success' })
    },
    formatTime(t) { return t ? t.substring(0, 10) : '' }
  }
}
</script>

<style>
.page { background: #f5f6fa; min-height: 100vh; }

.status-bar { width: 100%; background: #fff; }
.topbar {
  display: flex; align-items: center;
  padding: 16rpx 32rpx;
  background: #fff;
  border-bottom: 1rpx solid #f4f5f9;
}
.back-btn {
  width: 64rpx; height: 64rpx; border-radius: 50%;
  background: #eef4ff; color: #5B9CF6;
  font-size: 32rpx; font-weight: 600;
  display: flex; align-items: center; justify-content: center;
  margin-right: 20rpx;
}
.topbar-title { font-size: 32rpx; font-weight: 700; color: #111; letter-spacing: 2rpx; }

.video-player { width: 100%; height: 420rpx; background: #000; }

.content { background: #fff; margin: 24rpx 32rpx; border-radius: 20rpx; padding: 32rpx; box-shadow: 0 4rpx 24rpx rgba(91,156,246,0.05); }

.title { font-size: 36rpx; font-weight: 700; color: #111; display: block; line-height: 1.4; letter-spacing: 1rpx; }
.time { font-size: 24rpx; color: #aaa; display: block; margin-top: 12rpx; margin-bottom: 28rpx; }

.progress-card { background: #f5f6fa; border-radius: 16rpx; padding: 24rpx; margin-bottom: 32rpx; }
.progress-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14rpx; }
.progress-label { font-size: 26rpx; color: #555; font-weight: 500; }
.progress-pct { font-size: 30rpx; color: #5B9CF6; font-weight: 700; }
.progress-bar { height: 10rpx; background: #e8eaf3; border-radius: 5rpx; overflow: hidden; }
.progress-inner { height: 100%; background: linear-gradient(90deg, #5B9CF6, #3B82F6); border-radius: 5rpx; transition: width 0.3s; }

.section-head { display: flex; align-items: center; margin-bottom: 16rpx; }
.section-bar { width: 6rpx; height: 26rpx; background: #5B9CF6; border-radius: 3rpx; margin-right: 14rpx; }
.section-title { font-size: 30rpx; font-weight: 700; color: #111; }

.desc { font-size: 28rpx; color: #555; line-height: 1.8; }

.tip { position: fixed; top: 500rpx; left: 50%; transform: translateX(-50%); background: rgba(0,0,0,0.7); color: #fff; padding: 18rpx 36rpx; border-radius: 40rpx; font-size: 26rpx; white-space: nowrap; }
</style>
