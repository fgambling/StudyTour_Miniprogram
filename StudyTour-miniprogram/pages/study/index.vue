<template>
  <view class="page">
    <view class="glow" />

    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />
    <view class="topbar">
      <view class="brand-mark" />
      <text class="topbar-title">研学</text>
    </view>

    <!-- Hero -->
    <view class="hero">
      <text class="hero-bold">学习中心</text>
      <text class="hero-desc">观看视频，挑战考题，提升自我</text>
    </view>

    <!-- 胶囊 Tab -->
    <view class="pill-tabs">
      <view class="pill" :class="{ active: tab === 'video' }" @click="tab = 'video'">视频学习</view>
      <view class="pill" :class="{ active: tab === 'exam' }" @click="tab = 'exam'">考试刷题</view>
    </view>

    <!-- 视频列表 -->
    <view v-if="tab === 'video'" class="list">
      <view v-for="item in videos" :key="item.id" class="video-card" @click="goVideo(item.id)">
        <image :src="item.coverUrl || '/static/video-placeholder.png'" class="video-cover" mode="aspectFill" />
        <view class="video-info">
          <text class="video-title">{{ item.title }}</text>
          <text class="video-desc">{{ item.description }}</text>
          <view class="video-footer">
            <text class="video-time">{{ formatTime(item.createdAt) }}</text>
            <view v-if="getProgress(item.id)" class="progress-bar">
              <view class="progress-inner" :style="{ width: getProgress(item.id) + '%' }" />
            </view>
          </view>
        </view>
      </view>
      <view v-if="videos.length === 0" class="empty">暂无视频</view>
    </view>

    <!-- 考试列表 -->
    <view v-if="tab === 'exam'" class="list">
      <view v-for="item in exams" :key="item.id" class="exam-card" @click="goExam(item.id)">
        <view class="exam-body">
          <text class="exam-title">{{ item.title }}</text>
          <text class="exam-desc">{{ item.description }}</text>
          <view class="exam-meta">
            <text class="meta-tag">{{ item.durationMinutes }} 分钟</text>
            <text class="meta-tag">满分 {{ item.totalScore }}</text>
            <text class="meta-tag">及格 {{ item.passScore }}</text>
          </view>
        </view>
        <view class="exam-btn">开始 →</view>
      </view>
      <view v-if="exams.length === 0" class="empty">暂无考题</view>
    </view>
  </view>
</template>

<script>
import { get } from '@/utils/request.js'

export default {
  data() {
    return { tab: 'video', videos: [], exams: [], progressMap: {}, statusBarHeight: 0 }
  },
  onLoad() {
    this.statusBarHeight = uni.getWindowInfo().statusBarHeight || 0
    this.fetchVideos(); this.fetchExams()
  },
  methods: {
    async fetchVideos() {
      const res = await get('/api/videos', { page: 0, size: 20 })
      this.videos = res.data.content
    },
    async fetchExams() {
      const res = await get('/api/exams', { page: 0, size: 20 })
      this.exams = res.data.content
    },
    goVideo(id) { uni.navigateTo({ url: `/pages/video-detail/index?id=${id}` }) },
    goExam(id) { uni.navigateTo({ url: `/pages/exam/index?id=${id}` }) },
    formatTime(t) { return t ? t.substring(0, 10) : '' },
    getProgress(videoId) {
      const p = this.progressMap[videoId]
      if (!p) return 0
      return Math.min(100, Math.round((p.watchedSeconds / (p.video?.duration || 1)) * 100))
    }
  }
}
</script>

<style>
.page { background: #fff; min-height: 100vh; position: relative; overflow: hidden; }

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

/* Hero */
.hero { padding: 24rpx 40rpx 24rpx; position: relative; z-index: 1; }
.hero-bold { display: block; font-size: 52rpx; font-weight: 700; color: #111; letter-spacing: 3rpx; line-height: 1.2; }
.hero-desc { display: block; font-size: 26rpx; color: #999; margin-top: 12rpx; }

/* 胶囊 Tab */
.pill-tabs {
  display: flex; gap: 16rpx;
  padding: 24rpx 32rpx 16rpx;
  position: relative; z-index: 1;
}
.pill {
  padding: 16rpx 32rpx; font-size: 26rpx;
  background: #f5f6fa; color: #666;
  border-radius: 50rpx; font-weight: 500;
}
.pill.active {
  background: #5B9CF6; color: #fff; font-weight: 700;
  box-shadow: 0 6rpx 16rpx rgba(91,156,246,0.25);
}

.list { padding: 16rpx 32rpx 40rpx; position: relative; z-index: 1; }

/* 视频卡片 */
.video-card {
  background: #fff; border-radius: 20rpx; margin-bottom: 24rpx;
  overflow: hidden; display: flex; box-shadow: 0 4rpx 24rpx rgba(91,156,246,0.06);
}
.video-cover { width: 220rpx; height: 148rpx; flex-shrink: 0; }
.video-info { flex: 1; padding: 24rpx 24rpx 20rpx; display: flex; flex-direction: column; justify-content: space-between; }
.video-title { font-size: 30rpx; font-weight: 700; color: #111; line-height: 1.4; }
.video-desc { font-size: 24rpx; color: #aaa; margin-top: 8rpx; line-height: 1.4; }
.video-footer { display: flex; align-items: center; gap: 16rpx; margin-top: 12rpx; }
.video-time { font-size: 22rpx; color: #ccc; }
.progress-bar { flex: 1; height: 6rpx; background: #f0f1f8; border-radius: 3rpx; overflow: hidden; }
.progress-inner { height: 100%; background: #5B9CF6; border-radius: 3rpx; }

/* 考试卡片 */
.exam-card {
  background: #fff; border-radius: 20rpx; margin-bottom: 24rpx;
  padding: 28rpx; display: flex; align-items: center;
  box-shadow: 0 4rpx 24rpx rgba(91,156,246,0.06);
}
.exam-body { flex: 1; }
.exam-title { font-size: 30rpx; font-weight: 700; color: #111; display: block; margin-bottom: 8rpx; }
.exam-desc { font-size: 24rpx; color: #aaa; display: block; margin-bottom: 16rpx; line-height: 1.4; }
.exam-meta { display: flex; gap: 12rpx; flex-wrap: wrap; }
.meta-tag { font-size: 22rpx; color: #5B9CF6; background: #eef0fd; padding: 4rpx 14rpx; border-radius: 20rpx; }
.exam-btn { color: #5B9CF6; font-size: 26rpx; font-weight: 700; white-space: nowrap; margin-left: 20rpx; }

.empty { text-align: center; color: #bbb; padding: 80rpx 0; font-size: 28rpx; }
</style>
