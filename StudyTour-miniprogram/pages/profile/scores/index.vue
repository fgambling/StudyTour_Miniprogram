<template>
  <view class="page">
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />
    <view class="topbar">
      <view class="back-btn" @click="uni.navigateBack()">←</view>
      <text class="topbar-title">我的评分</text>
    </view>

    <view class="cards">
      <view class="score-card" v-for="item in scoreItems" :key="item.key">
        <view class="score-icon" :style="{ background: item.bg }">{{ item.icon }}</view>
        <view class="score-info">
          <text class="score-type">{{ item.label }}</text>
          <text class="score-desc">{{ item.desc }}</text>
        </view>
        <view class="score-val-wrap">
          <text class="score-val" :style="{ color: item.color }">{{ scores[item.key] || '-' }}</text>
          <text class="score-unit">分</text>
        </view>
      </view>
    </view>

    <view class="section-head">
      <view class="section-bar" />
      <text class="section-title">评分记录</text>
    </view>

    <view v-if="details.length === 0" class="empty">暂无评分记录</view>
    <view v-for="d in details" :key="d.id" class="record-card">
      <view class="record-left">
        <view class="record-dot" :style="{ background: typeColor(d.type) }" />
        <view>
          <text class="record-comment">{{ typeLabel(d.type) }}评分</text>
          <text class="record-time">{{ formatTime(d.createdAt) }}</text>
        </view>
      </view>
      <text class="record-score" :style="{ color: typeColor(d.type) }">{{ d.score }}</text>
    </view>
  </view>
</template>

<script>
import { get } from '@/utils/request.js'
const typeMap = { video: { label: '视频', color: '#5B9CF6', bg: '#eef4ff', icon: '🎬' }, activity: { label: '活动', color: '#F87171', bg: '#FFF1F2', icon: '🎯' }, mentor: { label: '导师', color: '#FBBF24', bg: '#FFFBEB', icon: '👨‍🏫' } }

export default {
  data() {
    return {
      statusBarHeight: 0, scores: {}, details: [],
      scoreItems: [
        { key: 'video',    label: '视频评分', desc: '视频学习综合评分', icon: '🎬', bg: '#eef4ff', color: '#5B9CF6' },
        { key: 'activity', label: '活动评分', desc: '线下活动综合评分', icon: '🎯', bg: '#FFF1F2', color: '#F87171' },
        { key: 'mentor',   label: '导师评分', desc: '线下导师综合评分', icon: '👨‍🏫', bg: '#FFFBEB', color: '#FBBF24' },
      ]
    }
  },
  onLoad() {
    this.statusBarHeight = uni.getWindowInfo().statusBarHeight || 0
  },
  onShow() {
    this.fetchScores()
  },
  methods: {
    async fetchScores() {
      const res = await get('/api/user/scores')
      const s = res.data
      this.scores = {
        video:    s.video    != null ? s.video.toFixed(1)    : '',
        activity: s.activity != null ? s.activity.toFixed(1) : '',
        mentor:   s.mentor   != null ? s.mentor.toFixed(1)   : '',
      }
      this.details = (s.details || []).filter(d => d.type !== 'exam')
    },
    typeLabel(t) { return typeMap[t]?.label || t },
    typeColor(t) { return typeMap[t]?.color || '#aaa' },
    formatTime(t) { return t ? t.substring(0, 10) : '' }
  }
}
</script>

<style>
.page { background: #f5f6fa; min-height: 100vh; padding-bottom: 60rpx; }
.status-bar { width: 100%; background: #fff; }
.topbar { display: flex; align-items: center; padding: 20rpx 40rpx; background: #fff; border-bottom: 1rpx solid #f4f5f9; }
.back-btn { width: 64rpx; height: 64rpx; border-radius: 50%; background: #eef4ff; color: #5B9CF6; font-size: 32rpx; font-weight: 600; display: flex; align-items: center; justify-content: center; margin-right: 20rpx; }
.topbar-title { font-size: 32rpx; font-weight: 700; color: #111; letter-spacing: 2rpx; }

.cards { padding: 32rpx 32rpx 16rpx; display: flex; flex-direction: column; gap: 20rpx; }
.score-card { background: #fff; border-radius: 20rpx; padding: 28rpx 32rpx; display: flex; align-items: center; box-shadow: 0 4rpx 20rpx rgba(91,156,246,0.06); }
.score-icon { width: 80rpx; height: 80rpx; border-radius: 20rpx; display: flex; align-items: center; justify-content: center; font-size: 40rpx; margin-right: 24rpx; flex-shrink: 0; }
.score-info { flex: 1; }
.score-type { font-size: 30rpx; font-weight: 700; color: #111; display: block; }
.score-desc { font-size: 24rpx; color: #aaa; display: block; margin-top: 6rpx; }
.score-val-wrap { display: flex; align-items: baseline; gap: 4rpx; }
.score-val { font-size: 56rpx; font-weight: 700; line-height: 1; }
.score-unit { font-size: 22rpx; color: #aaa; }

.section-head { display: flex; align-items: center; padding: 8rpx 32rpx 16rpx; }
.section-bar { width: 6rpx; height: 26rpx; background: #5B9CF6; border-radius: 3rpx; margin-right: 14rpx; }
.section-title { font-size: 28rpx; font-weight: 700; color: #111; }

.record-card { background: #fff; margin: 0 32rpx 16rpx; border-radius: 16rpx; padding: 24rpx 28rpx; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04); }
.record-left { display: flex; align-items: flex-start; gap: 16rpx; flex: 1; }
.record-dot { width: 12rpx; height: 12rpx; border-radius: 50%; margin-top: 10rpx; flex-shrink: 0; }
.record-comment { font-size: 28rpx; color: #333; display: block; line-height: 1.5; }
.record-time { font-size: 22rpx; color: #aaa; display: block; margin-top: 6rpx; }
.record-score { font-size: 40rpx; font-weight: 700; flex-shrink: 0; margin-left: 16rpx; }
.empty { text-align: center; color: #bbb; padding: 80rpx 0; font-size: 28rpx; }
</style>
