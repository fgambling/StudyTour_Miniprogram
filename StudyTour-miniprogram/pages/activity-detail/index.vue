<template>
  <view class="page">
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />
    <view class="topbar">
      <view class="back-btn" @click="goBack">←</view>
      <text class="topbar-title">活动详情</text>
    </view>

    <view v-if="activity" class="body">
      <!-- 头图 -->
      <view v-if="activity.imageUrl" class="cover-wrap">
        <image :src="activity.imageUrl" class="cover" mode="aspectFill" />
        <view class="cover-mask" />
      </view>

      <!-- 标题卡 -->
      <view class="title-card">
        <view class="title-row">
          <text class="title">{{ activity.title }}</text>
          <view class="tag" :class="statusClass(activity.status)">{{ statusText(activity.status) }}</view>
        </view>
        <view class="participant-bar">
          <text class="participant-icon">👥</text>
          <text class="participant-text">{{ activity.participantCount || 0 }} 人已报名</text>
        </view>
      </view>

      <!-- 活动时间卡 -->
      <view class="time-card">
        <view class="time-item">
          <text class="time-label">开始时间</text>
          <text class="time-val">{{ formatDateTime(activity.startTime) }}</text>
        </view>
        <view class="time-divider" />
        <view class="time-item">
          <text class="time-label">结束时间</text>
          <text class="time-val">{{ formatDateTime(activity.endTime) }}</text>
        </view>
      </view>

      <!-- 活动要求 -->
      <view v-if="activity.requirement" class="info-card">
        <view class="info-head">
          <view class="info-bar" />
          <text class="info-title">活动要求</text>
        </view>
        <text class="info-text">{{ activity.requirement }}</text>
      </view>

      <!-- 活动详情 -->
      <view class="info-card">
        <view class="info-head">
          <view class="info-bar" />
          <text class="info-title">活动详情</text>
        </view>
        <view class="rich-body">
          <rich-text :nodes="activity.content" />
        </view>
      </view>

      <!-- 底部操作 -->
      <view class="bottom-bar">
        <button v-if="activity.status !== 2 && !joined"
                class="btn-join" @click="handleJoin" :loading="loading">立即报名</button>
        <view v-else-if="joined" class="state-text joined">✓ 已报名</view>
        <view v-else class="state-text ended">活动已结束</view>
      </view>
    </view>

    <view v-else class="empty">加载中...</view>
  </view>
</template>

<script>
import { get, post } from '@/utils/request.js'

export default {
  data() {
    return { activity: null, loading: false, joined: false, statusBarHeight: 0 }
  },
  onLoad({ id }) {
    this.id = id
    this.statusBarHeight = uni.getWindowInfo().statusBarHeight || 0
    this.fetchDetail()
  },
  methods: {
    goBack() { uni.navigateBack() },
    async fetchDetail() {
      const res = await get(`/api/activities/${this.id}`)
      this.activity = res.data
    },
    async handleJoin() {
      this.loading = true
      try {
        await post(`/api/activities/${this.id}/join`)
        this.joined = true
        this.activity.participantCount++
        uni.showToast({ title: '报名成功', icon: 'success' })
      } catch (e) {
      } finally {
        this.loading = false
      }
    },
    formatDateTime(t) {
      if (!t) return '-'
      return t.replace('T', ' ').substring(0, 16)
    },
    statusText(s) { return { 0: '未开始', 1: '进行中', 2: '已结束' }[s] || '' },
    statusClass(s) { return { 0: 'tag-gray', 1: 'tag-blue', 2: 'tag-green' }[s] || '' }
  }
}
</script>

<style>
.page { background: #f5f6fa; min-height: 100vh; padding-bottom: 200rpx; }

.status-bar { width: 100%; background: #fff; }
.topbar {
  display: flex; align-items: center;
  padding: 16rpx 32rpx; background: #fff;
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

/* 头图 */
.cover-wrap { position: relative; width: 100%; height: 400rpx; }
.cover { width: 100%; height: 400rpx; display: block; }
.cover-mask { position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(0,0,0,0) 60%, rgba(245,246,250,1) 100%); }

/* 标题卡 */
.title-card {
  background: #fff; margin: -40rpx 32rpx 0; position: relative; z-index: 1;
  padding: 36rpx 32rpx; border-radius: 24rpx;
  box-shadow: 0 8rpx 28rpx rgba(91,156,246,0.08);
}
.title-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 20rpx; margin-bottom: 24rpx; }
.title { font-size: 38rpx; font-weight: 700; color: #111; flex: 1; line-height: 1.4; letter-spacing: 1rpx; }
.tag { font-size: 22rpx; padding: 6rpx 18rpx; border-radius: 100rpx; flex-shrink: 0; font-weight: 500; }
.tag-blue  { background: #eef0fd; color: #5B9CF6; }
.tag-green { background: #f0faf4; color: #0a9960; }
.tag-gray  { background: #f5f5f5; color: #aaa; }

.participant-bar { display: flex; align-items: center; gap: 12rpx; padding: 16rpx 20rpx; background: #f7f9fc; border-radius: 14rpx; }
.participant-icon { font-size: 26rpx; }
.participant-text { font-size: 26rpx; color: #555; font-weight: 500; }

/* 时间卡 */
.time-card {
  background: #fff; margin: 20rpx 32rpx 0;
  padding: 28rpx 32rpx; border-radius: 24rpx;
  display: flex; align-items: center;
  box-shadow: 0 4rpx 20rpx rgba(91,156,246,0.05);
}
.time-item { flex: 1; display: flex; flex-direction: column; gap: 10rpx; }
.time-label { font-size: 22rpx; color: #aaa; letter-spacing: 1rpx; }
.time-val { font-size: 28rpx; color: #111; font-weight: 600; }
.time-divider { width: 1rpx; height: 70rpx; background: #eef0f5; margin: 0 28rpx; }

/* 信息卡 */
.info-card {
  background: #fff; margin: 20rpx 32rpx 0;
  padding: 32rpx; border-radius: 24rpx;
  box-shadow: 0 4rpx 20rpx rgba(91,156,246,0.05);
}
.info-head { display: flex; align-items: center; margin-bottom: 20rpx; }
.info-bar { width: 6rpx; height: 26rpx; background: #5B9CF6; border-radius: 3rpx; margin-right: 14rpx; }
.info-title { font-size: 30rpx; font-weight: 700; color: #111; }
.info-text { font-size: 28rpx; color: #555; line-height: 1.8; display: block; }
.rich-body { font-size: 28rpx; color: #444; line-height: 1.8; }

/* 底部操作 */
.bottom-bar {
  position: fixed; bottom: 0; left: 0; right: 0;
  padding: 20rpx 40rpx 40rpx; background: #fff;
  box-shadow: 0 -4rpx 20rpx rgba(0,0,0,0.05);
}
.btn-join {
  width: 100%; height: 96rpx; line-height: 96rpx;
  background: linear-gradient(135deg, #5B9CF6, #3B82F6);
  color: #fff; border-radius: 16rpx;
  font-size: 32rpx; font-weight: 600; letter-spacing: 4rpx;
  border: none; box-shadow: 0 8rpx 24rpx rgba(91,156,246,0.3);
}
.state-text { text-align: center; font-size: 30rpx; padding: 28rpx 0; font-weight: 600; }
.state-text.joined { color: #5B9CF6; }
.state-text.ended  { color: #aaa; }

.empty { text-align: center; padding: 80rpx; color: #bbb; font-size: 28rpx; }
</style>
