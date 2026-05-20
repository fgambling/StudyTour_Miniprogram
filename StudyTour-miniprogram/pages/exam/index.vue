<template>
  <view class="page">
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />
    <view class="topbar">
      <view class="back-btn" @click="goBack">←</view>
      <text class="topbar-title">考试</text>
    </view>

    <!-- 答题视图 -->
    <view v-if="!submitted">
      <view class="exam-header">
        <text class="exam-title">{{ exam.title }}</text>
        <text class="exam-desc">{{ exam.description }}</text>
        <view class="exam-meta">
          <text class="meta-tag">{{ exam.durationMinutes }} 分钟</text>
          <text class="meta-tag">满分 {{ exam.totalScore }}</text>
        </view>
      </view>

      <view v-for="(q, idx) in exam.questions" :key="q.id" class="question">
        <view class="q-head">
          <view class="q-num">{{ idx + 1 }}</view>
          <text class="q-total">/ {{ exam.questions.length }}</text>
        </view>
        <text class="q-text">{{ q.content }}</text>
        <view v-for="opt in options(q)" :key="opt.key"
              class="option" :class="{ selected: answers[q.id] === opt.key }"
              @click="answers[q.id] = opt.key">
          <view class="opt-key" :class="{ 'opt-key-selected': answers[q.id] === opt.key }">{{ opt.key }}</view>
          <text class="opt-text">{{ opt.text }}</text>
        </view>
      </view>

      <view class="submit-bar">
        <button class="btn-submit" @click="handleSubmit" :loading="loading">提交答案</button>
      </view>
    </view>

    <!-- 结果视图 -->
    <view v-else class="result">
      <view class="result-circle" :class="result.passed ? 'pass' : 'fail'">
        <text class="result-score">{{ result.score }}</text>
        <text class="result-unit">分</text>
      </view>
      <text class="result-status">{{ result.passed ? '恭喜，通过考试！' : '未通过，继续加油' }}</text>
      <text class="result-pass-line">及格线 {{ result.passScore }} 分</text>
      <button class="btn-back" @click="goBack">返回</button>
    </view>
  </view>
</template>

<script>
import { get, post } from '@/utils/request.js'

export default {
  data() {
    return { exam: { questions: [] }, answers: {}, submitted: false, result: null, loading: false, statusBarHeight: 0 }
  },
  onLoad({ id }) {
    this.id = id
    this.statusBarHeight = uni.getWindowInfo().statusBarHeight || 0
    this.fetchExam()
  },
  methods: {
    goBack() { uni.navigateBack() },
    async fetchExam() {
      const res = await get(`/api/exams/${this.id}`)
      this.exam = res.data
    },
    options(q) {
      const opts = [{ key: 'A', text: q.optionA }, { key: 'B', text: q.optionB }]
      if (q.optionC) opts.push({ key: 'C', text: q.optionC })
      if (q.optionD) opts.push({ key: 'D', text: q.optionD })
      return opts
    },
    async handleSubmit() {
      const unanswered = this.exam.questions.filter(q => !this.answers[q.id])
      if (unanswered.length > 0) {
        return uni.showToast({ title: `还有 ${unanswered.length} 题未作答`, icon: 'none' })
      }
      this.loading = true
      try {
        const payload = {}
        Object.entries(this.answers).forEach(([k, v]) => { payload[k] = v })
        const res = await post(`/api/exams/${this.id}/submit`, payload)
        this.result = res.data
        this.submitted = true
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style>
.page { background: #f5f6fa; min-height: 100vh; padding-bottom: 160rpx; }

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

/* 考试头 */
.exam-header { background: #fff; margin: 24rpx 32rpx; border-radius: 20rpx; padding: 32rpx; box-shadow: 0 4rpx 24rpx rgba(91,156,246,0.05); }
.exam-title { font-size: 36rpx; font-weight: 700; color: #111; display: block; margin-bottom: 12rpx; letter-spacing: 1rpx; }
.exam-desc { font-size: 26rpx; color: #aaa; display: block; margin-bottom: 20rpx; line-height: 1.5; }
.exam-meta { display: flex; gap: 12rpx; }
.meta-tag { font-size: 22rpx; color: #5B9CF6; background: #eef0fd; padding: 6rpx 16rpx; border-radius: 20rpx; }

/* 题目 */
.question { background: #fff; margin: 0 32rpx 20rpx; border-radius: 20rpx; padding: 32rpx 28rpx; box-shadow: 0 4rpx 24rpx rgba(91,156,246,0.05); }
.q-head { display: flex; align-items: baseline; margin-bottom: 16rpx; }
.q-num {
  font-size: 40rpx; font-weight: 700; color: #5B9CF6;
  line-height: 1; letter-spacing: 1rpx;
}
.q-total { font-size: 22rpx; color: #aaa; margin-left: 6rpx; }
.q-text { font-size: 30rpx; color: #111; display: block; margin-bottom: 24rpx; line-height: 1.7; font-weight: 500; }

/* 选项 */
.option { display: flex; align-items: center; padding: 22rpx; border: 2rpx solid #f0f1f8; border-radius: 14rpx; margin-bottom: 14rpx; }
.option.selected { border-color: #5B9CF6; background: #f0f2fd; }
.opt-key {
  width: 56rpx; height: 56rpx; border-radius: 50%;
  background: #f5f6fa; color: #555;
  font-size: 26rpx; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  margin-right: 20rpx; flex-shrink: 0;
  line-height: 56rpx; text-align: center;
}
.opt-key-selected { background: #5B9CF6; color: #fff; box-shadow: 0 4rpx 12rpx rgba(91,156,246,0.3); }
.opt-text { font-size: 28rpx; color: #333; line-height: 1.5; flex: 1; }

/* 提交栏 */
.submit-bar { position: fixed; bottom: 0; left: 0; right: 0; padding: 20rpx 40rpx 40rpx; background: #fff; border-top: 1rpx solid #f4f5f9; }
.btn-submit { width: 100%; height: 96rpx; line-height: 96rpx; background: #5B9CF6; color: #fff; border-radius: 16rpx; font-size: 32rpx; font-weight: 600; letter-spacing: 4rpx; border: none; box-shadow: 0 8rpx 24rpx rgba(91,156,246,0.25); }

/* 结果 */
.result { display: flex; flex-direction: column; align-items: center; padding: 100rpx 48rpx 60rpx; }
.result-circle { width: 280rpx; height: 280rpx; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; margin-bottom: 56rpx; }
.pass { background: linear-gradient(135deg, #5B9CF6, #3B82F6); box-shadow: 0 16rpx 40rpx rgba(91,156,246,0.3); }
.fail { background: linear-gradient(135deg, #777, #444); box-shadow: 0 16rpx 40rpx rgba(0,0,0,0.15); }
.result-score { font-size: 96rpx; color: #fff; font-weight: 700; line-height: 1; letter-spacing: 2rpx; }
.result-unit { font-size: 28rpx; color: rgba(255,255,255,0.7); margin-top: 4rpx; }
.result-status { font-size: 40rpx; font-weight: 700; color: #111; margin-bottom: 14rpx; letter-spacing: 2rpx; }
.result-pass-line { font-size: 26rpx; color: #aaa; margin-bottom: 72rpx; }
.btn-back { width: 400rpx; height: 96rpx; line-height: 96rpx; background: #5B9CF6; color: #fff; border-radius: 16rpx; font-size: 30rpx; font-weight: 600; letter-spacing: 4rpx; border: none; box-shadow: 0 8rpx 24rpx rgba(91,156,246,0.25); }
</style>
