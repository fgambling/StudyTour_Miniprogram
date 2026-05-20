<template>
  <view class="page">
    <view class="hero">
      <view class="hero-glow" />
      <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />
      <view class="topbar">
        <view class="brand-mark" />
        <text class="topbar-title">我的</text>
      </view>
      <view class="user-row">
        <view class="avatar-wrap">
          <image :src="userInfo.avatar || '/static/default-avatar.png'" class="avatar" mode="aspectFill" />
        </view>
        <view class="user-info">
          <view class="nickname-row">
            <text class="nickname">{{ userInfo.nickname || '未设置昵称' }}</text>
            <view class="edit-tag" @click="openEdit">编辑</view>
          </view>
          <text class="user-sub">{{ levelName }} · ID {{ userInfo.miniId || '-' }}</text>
        </view>
      </view>
    </view>

    <!-- 功能菜单 -->
    <view class="group">
      <view class="group-card">
        <view class="menu-item" @click="go('scores')">
          <view class="menu-icon" style="background:#eef4ff">⭐</view>
          <text class="menu-label">我的评分</text>
          <text class="menu-arrow">›</text>
        </view>
        <view class="menu-item" @click="go('tasks')">
          <view class="menu-icon" style="background:#F0FDF4">📋</view>
          <text class="menu-label">我的任务</text>
          <text class="menu-arrow">›</text>
        </view>
        <view class="menu-item" @click="go('wallet')">
          <view class="menu-icon" style="background:#FFFBEB">💰</view>
          <text class="menu-label">钱包</text>
          <text class="balance-hint">¥{{ userInfo.balance || '0.00' }}</text>
          <text class="menu-arrow">›</text>
        </view>
        <view class="menu-item" @click="go('activities')">
          <view class="menu-icon" style="background:#FFF1F2">🎯</view>
          <text class="menu-label">我的活动</text>
          <text class="menu-arrow">›</text>
        </view>
        <view class="menu-item" @click="go('settings')">
          <view class="menu-icon" style="background:#F5F3FF">⚙️</view>
          <text class="menu-label">设置</text>
          <text class="menu-arrow">›</text>
        </view>
      </view>
    </view>

    <!-- 编辑弹窗 -->
    <view v-if="showEdit" class="overlay">
      <view class="modal">
        <view class="modal-header">
          <text class="modal-title">编辑资料</text>
          <view class="modal-close" @click="showEdit = false">✕</view>
        </view>

        <!-- 头像 -->
        <view class="avatar-section">
          <view class="edit-avatar-wrap">
            <image :src="editForm.avatar || '/static/default-avatar.png'" class="edit-avatar" mode="aspectFill" />
          </view>
          <view class="avatar-actions">
            <view class="change-avatar-btn" @click="changeAvatar">更换头像</view>
            <button v-if="wxAvatarPending" class="wx-confirm-btn" open-type="chooseAvatar" @chooseavatar="onChooseAvatar">
              点击获取微信头像
            </button>
          </view>
        </view>

        <!-- 昵称 -->
        <view class="field-section">
          <text class="field-label">昵称</text>
          <view class="field-row">
            <input
              class="field-input"
              type="text"
              v-model="editForm.nickname"
              maxlength="15"
              placeholder="请输入昵称"
              placeholder-class="ph"
            />
          </view>
        </view>

        <!-- 保存按钮 -->
        <button class="btn-save" @click="handleSave" :loading="saving">保存</button>
      </view>
    </view>
  </view>
</template>

<script>
import { get, put } from '@/utils/request.js'
const BASE_URL = 'http://localhost:8080'
const levelMap = { 1: '青铜', 2: '黄金', 3: '钻石', 4: '荣耀', 5: '王者' }

export default {
  data() {
    return {
      userInfo: {},
      statusBarHeight: 0,
      showEdit: false,
      saving: false,
      editForm: { avatar: '', nickname: '' },
      wxAvatarPending: false
    }
  },
  computed: {
    levelName() { return levelMap[this.userInfo.level] || '青铜' }
  },
  onLoad() {
    this.statusBarHeight = uni.getWindowInfo().statusBarHeight || 0
  },
  onShow() { this.fetchData() },
  methods: {
    async fetchData() {
      const res = await get('/api/user/me')
      this.userInfo = res.data
      uni.setStorageSync('userInfo', JSON.stringify(res.data))
    },

    openEdit() {
      this.editForm = { avatar: this.userInfo.avatar || '', nickname: this.userInfo.nickname || '' }
      this.wxAvatarPending = false
      this.showEdit = true
    },

    changeAvatar() {
      uni.showActionSheet({
        itemList: ['使用微信头像', '从相册选择'],
        success: ({ tapIndex }) => {
          if (tapIndex === 0) {
            this.wxAvatarPending = true
          } else {
            this.wxAvatarPending = false
            this.chooseFromAlbum()
          }
        }
      })
    },

    // 微信头像
    onChooseAvatar(e) {
      this.editForm.avatar = e.detail.avatarUrl
      this.wxAvatarPending = false
    },

    // 本地相册
    chooseFromAlbum() {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album'],
        success: ({ tempFilePaths }) => {
          this.uploadImage(tempFilePaths[0])
        }
      })
    },

    // 上传图片到服务器
    uploadImage(filePath) {
      const token = uni.getStorageSync('token')
      uni.uploadFile({
        url: BASE_URL + '/api/upload/image',
        filePath,
        name: 'file',
        header: { Authorization: `Bearer ${token}` },
        success: (res) => {
          const data = JSON.parse(res.data)
          if (data.code === 200) {
            this.editForm.avatar = data.data
          } else {
            uni.showToast({ title: '上传失败', icon: 'none' })
          }
        },
        fail: () => uni.showToast({ title: '上传失败', icon: 'none' })
      })
    },

    async handleSave() {
      // 如果头像是微信临时地址，先上传
      if (this.editForm.avatar && this.editForm.avatar.startsWith('http://tmp')) {
        await new Promise((resolve, reject) => {
          const token = uni.getStorageSync('token')
          uni.uploadFile({
            url: BASE_URL + '/api/upload/image',
            filePath: this.editForm.avatar,
            name: 'file',
            header: { Authorization: `Bearer ${token}` },
            success: (res) => {
              const data = JSON.parse(res.data)
              if (data.code === 200) { this.editForm.avatar = data.data; resolve() }
              else reject()
            },
            fail: reject
          })
        })
      }

      this.saving = true
      try {
        await put('/api/user/me', { nickname: this.editForm.nickname, avatar: this.editForm.avatar })
        uni.showToast({ title: '保存成功', icon: 'success' })
        this.showEdit = false
        this.fetchData()
      } finally {
        this.saving = false
      }
    },

    go(page) { uni.navigateTo({ url: `/pages/profile/${page}/index` }) }
  }
}
</script>

<style>
.page { background: #f5f6fa; min-height: 100vh; padding-bottom: 60rpx; }

.hero { background: linear-gradient(160deg, #5B9CF6, #3B82F6); padding-bottom: 40rpx; position: relative; overflow: hidden; }
.hero-glow { position: absolute; width: 500rpx; height: 500rpx; right: -180rpx; top: -160rpx; background: radial-gradient(circle, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 70%); border-radius: 50%; }
.status-bar { width: 100%; position: relative; z-index: 1; }
.topbar { display: flex; align-items: center; padding: 20rpx 40rpx; position: relative; z-index: 1; }
.brand-mark { width: 8rpx; height: 32rpx; background: #fff; border-radius: 4rpx; margin-right: 16rpx; }
.topbar-title { font-size: 32rpx; font-weight: 700; color: #fff; letter-spacing: 2rpx; }

.user-row { display: flex; align-items: center; gap: 28rpx; padding: 28rpx 40rpx 0; position: relative; z-index: 1; width: 100%; box-sizing: border-box; }
.avatar-wrap { width: 120rpx; height: 120rpx; border-radius: 50%; border: 4rpx solid rgba(255,255,255,0.4); overflow: hidden; background: rgba(255,255,255,0.15); position: relative; flex-shrink: 0; }
.avatar { width: 100%; height: 100%; }
.avatar-edit-badge { position: absolute; bottom: 0; right: 0; width: 40rpx; height: 40rpx; border-radius: 50%; background: #fff; color: #5B9CF6; font-size: 22rpx; display: flex; align-items: center; justify-content: center; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.15); }
.user-info { flex: 1; min-width: 0; }
.nickname-row { display: flex; align-items: center; width: 100%; }
.nickname { color: #fff; font-size: 36rpx; font-weight: 700; flex: 1; min-width: 0; }
.edit-tag { font-size: 22rpx; color: rgba(255,255,255,0.9); background: rgba(255,255,255,0.25); padding: 4rpx 16rpx; border-radius: 20rpx; flex-shrink: 0; }
.user-sub { color: rgba(255,255,255,0.75); font-size: 24rpx; display: block; margin-top: 8rpx; }

.group { margin: 32rpx 32rpx 0; }
.group-card { background: #fff; border-radius: 20rpx; overflow: hidden; box-shadow: 0 4rpx 24rpx rgba(91,156,246,0.06); }
.menu-item { display: flex; align-items: center; padding: 28rpx 32rpx; border-bottom: 1rpx solid #f4f5f9; }
.menu-item:last-child { border-bottom: none; }
.menu-icon { width: 72rpx; height: 72rpx; border-radius: 18rpx; display: flex; align-items: center; justify-content: center; font-size: 36rpx; margin-right: 24rpx; flex-shrink: 0; }
.menu-label { flex: 1; font-size: 30rpx; color: #111; font-weight: 500; }
.balance-hint { font-size: 28rpx; color: #5B9CF6; font-weight: 600; margin-right: 12rpx; }
.menu-arrow { font-size: 36rpx; color: #ccc; }

/* 编辑弹窗 */
.overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.45); display: flex; align-items: flex-end; z-index: 100; }
.modal { width: 100%; background: #fff; border-radius: 32rpx 32rpx 0 0; padding: 0 0 60rpx; }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: 40rpx 40rpx 24rpx; border-bottom: 1rpx solid #f4f5f9; }
.modal-title { font-size: 34rpx; font-weight: 700; color: #111; }
.modal-close { width: 56rpx; height: 56rpx; border-radius: 50%; background: #f5f6fa; color: #999; font-size: 26rpx; display: flex; align-items: center; justify-content: center; }

/* 头像区 */
.avatar-section { display: flex; align-items: center; gap: 32rpx; padding: 40rpx 40rpx 0; }
.edit-avatar-wrap { flex-shrink: 0; }
.edit-avatar { width: 120rpx; height: 120rpx; border-radius: 50%; border: 3rpx solid #f0f1f8; display: block; }
.avatar-actions { display: flex; flex-direction: column; gap: 16rpx; }
.change-avatar-btn { font-size: 26rpx; padding: 16rpx 40rpx; border-radius: 12rpx; text-align: center; background: #eef4ff; color: #5B9CF6; font-weight: 600; }
.wx-confirm-btn { font-size: 26rpx; padding: 16rpx 32rpx; border-radius: 12rpx; text-align: center; background: #07C160; color: #fff; border: none; line-height: normal; }

/* 昵称区 */
.field-section { padding: 32rpx 40rpx 0; }
.field-label { font-size: 24rpx; color: #aaa; display: block; margin-bottom: 12rpx; }
.field-row { background: #f5f6fa; border-radius: 14rpx; padding: 24rpx 28rpx; }
.field-input { width: 100%; font-size: 30rpx; color: #111; height: 56rpx; }
.ph { color: #ccc; }

/* 保存 */
.btn-save { margin: 40rpx 40rpx 0; width: calc(100% - 80rpx); height: 96rpx; line-height: 96rpx; background: #5B9CF6; color: #fff; border-radius: 16rpx; font-size: 30rpx; font-weight: 600; letter-spacing: 4rpx; border: none; box-shadow: 0 8rpx 24rpx rgba(91,156,246,0.3); }
</style>
