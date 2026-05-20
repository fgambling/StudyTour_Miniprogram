<template>
  <view class="page">
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />
    <view class="topbar">
      <view class="back-btn" @click="uni.navigateBack()">←</view>
      <text class="topbar-title">设置</text>
    </view>

    <view class="group">
      <view class="group-card">
        <view class="menu-item" @click="openModal('privacy_policy')">
          <text class="menu-label">隐私协议</text>
          <text class="menu-arrow">›</text>
        </view>
        <view class="menu-item" @click="openModal('user_agreement')">
          <text class="menu-label">用户政策</text>
          <text class="menu-arrow">›</text>
        </view>
      </view>
    </view>

    <view class="group">
      <view class="group-card">
        <view class="menu-item" @click="handleDeactivate">
          <text class="menu-label danger-text">注销账号</text>
          <text class="menu-arrow">›</text>
        </view>
        <view class="menu-item" @click="handleLogout">
          <text class="menu-label danger-text">退出登录</text>
          <text class="menu-arrow">›</text>
        </view>
      </view>
    </view>

    <text class="version">版本 1.0.0</text>

    <!-- 内容弹窗 -->
    <view v-if="showModal" class="overlay" @click.self="showModal = false">
      <view class="modal">
        <view class="modal-header">
          <text class="modal-title">{{ modalTitle }}</text>
          <view class="modal-close" @click="showModal = false">✕</view>
        </view>
        <scroll-view scroll-y class="modal-body">
          <view v-if="modalLoading" class="modal-loading">加载中...</view>
          <rich-text v-else :nodes="modalContent" />
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script>
import { get, del } from '@/utils/request.js'

const titleMap = { privacy_policy: '隐私协议', user_agreement: '用户政策' }

export default {
  data() {
    return {
      statusBarHeight: 0,
      showModal: false,
      modalTitle: '',
      modalContent: '',
      modalLoading: false
    }
  },
  onLoad() {
    this.statusBarHeight = uni.getWindowInfo().statusBarHeight || 0
  },
  methods: {
    async openModal(type) {
      this.modalTitle = titleMap[type] || ''
      this.modalContent = ''
      this.modalLoading = true
      this.showModal = true
      try {
        const res = await get(`/api/public/${type}`, null, { silent: true })
        this.modalContent = res.data?.content || '暂无内容'
      } catch (e) {
        this.modalContent = '暂无内容'
      } finally {
        this.modalLoading = false
      }
    },
    handleLogout() {
      uni.showModal({
        title: '退出登录', content: '确定要退出登录吗？',
        success: ({ confirm }) => {
          if (!confirm) return
          uni.removeStorageSync('token')
          uni.removeStorageSync('userInfo')
          uni.reLaunch({ url: '/pages/login/index' })
        }
      })
    },
    handleDeactivate() {
      uni.showModal({
        title: '注销账号', content: '注销后账号数据将永久删除，确定继续？',
        confirmColor: '#F87171',
        success: async ({ confirm }) => {
          if (!confirm) return
          try {
            await del('/api/user/me')
            uni.removeStorageSync('token')
            uni.removeStorageSync('userInfo')
            uni.reLaunch({ url: '/pages/login/index' })
          } catch (e) {}
        }
      })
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

.group { margin: 32rpx 32rpx 0; }
.group-card { background: #fff; border-radius: 20rpx; overflow: hidden; box-shadow: 0 4rpx 20rpx rgba(91,156,246,0.06); }
.menu-item { display: flex; align-items: center; justify-content: space-between; padding: 36rpx 32rpx; border-bottom: 1rpx solid #f4f5f9; }
.menu-item:last-child { border-bottom: none; }
.menu-label { font-size: 30rpx; color: #111; }
.menu-arrow { font-size: 36rpx; color: #ccc; }
.danger-text { color: #F87171; }
.version { display: block; text-align: center; font-size: 24rpx; color: #ccc; margin-top: 60rpx; }

/* 弹窗 */
.overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.45); display: flex; align-items: flex-end; z-index: 100; }
.modal { width: 100%; background: #fff; border-radius: 32rpx 32rpx 0 0; max-height: 75vh; display: flex; flex-direction: column; }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: 40rpx 40rpx 24rpx; border-bottom: 1rpx solid #f4f5f9; flex-shrink: 0; }
.modal-title { font-size: 34rpx; font-weight: 700; color: #111; }
.modal-close { width: 56rpx; height: 56rpx; border-radius: 50%; background: #f5f6fa; color: #999; font-size: 26rpx; display: flex; align-items: center; justify-content: center; }
.modal-body { flex: 1; padding: 32rpx 40rpx 60rpx; font-size: 28rpx; color: #444; line-height: 1.8; }
.modal-loading { text-align: center; color: #bbb; padding: 60rpx 0; }
</style>
