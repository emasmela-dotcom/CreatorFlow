'use client'

import { Suspense, useState, useEffect, useRef } from 'react'
import { ArrowLeft, Image, Video, Camera, Link, Calendar, Hash, Instagram, Twitter, Linkedin, Youtube, Save, Send, AlertCircle, Sparkles, FileText, Cloud, AtSign, MessageSquare, BookOpen, Newspaper, Tv } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import ContentAssistantBot from '@/components/bots/ContentAssistantBot'
import WriteThisForMe from '@/components/WriteThisForMe'
import ClaudeWrite from '@/components/ClaudeWrite'
import SchedulingAssistantBot from '@/components/bots/SchedulingAssistantBot'
import { FREE_BUILD_PHASE, canUsePaidTools } from '@/lib/aiUsagePolicy'

function pickRecorderMime(): string {
  if (typeof MediaRecorder === 'undefined') return ''
  const types = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4']
  return types.find((t) => MediaRecorder.isTypeSupported(t)) || ''
}

async function uploadFile(token: string, file: File, fileName: string): Promise<{
  video_url: string
  video_filename: string
  video_size_bytes: number
}> {
  const named = fileName.trim() || 'video.mp4'
  const formData = new FormData()
  formData.append('file', file, named)
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 60000)
  try {
    const res = await fetch('/api/documents/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
      signal: controller.signal,
    })
    const data = await res.json()
    if (!res.ok || !data.success || !data.video_url) {
      throw new Error(data.error || 'Could not save the video')
    }
    return {
      video_url: data.video_url,
      video_filename: data.video_filename || named,
      video_size_bytes: data.video_size_bytes || file.size,
    }
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Could not save the video. Try again.')
    }
    throw err
  } finally {
    window.clearTimeout(timer)
  }
}

function CreatePostInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [content, setContent] = useState('')
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([])
  const [scheduledDate, setScheduledDate] = useState('')
  const [scheduledTime, setScheduledTime] = useState('')
  const [hashtags, setHashtags] = useState('')
  const [mediaFiles, setMediaFiles] = useState<File[]>([])
  const [draftTitle, setDraftTitle] = useState('')
  const [token, setToken] = useState('')
  const tokenRef = useRef('')
  const [readyVideo, setReadyVideo] = useState<{
    video_url: string
    video_filename: string
    video_size_bytes: number
  } | null>(null)
  const [videoUploading, setVideoUploading] = useState(false)
  const [videoUploadError, setVideoUploadError] = useState<string | null>(null)
  const [cameraOn, setCameraOn] = useState(false)
  const [recording, setRecording] = useState(false)
  const liveVideoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const [subscriptionTier, setSubscriptionTier] = useState<string | null>(null)
  const [userEmail, setUserEmail] = useState('')
  const analysisRef = useRef<HTMLDivElement | null>(null)
  const [postInfo, setPostInfo] = useState<{
    monthlyLimit: number | null
    purchased: number
    postsThisMonth: number
    totalAvailable: number
    remaining: number
  } | null>(null)

  const platforms = [
    { id: 'instagram', name: 'Instagram', icon: Instagram, color: 'bg-gradient-to-r from-optimist-500 to-optimist-500' },
    { id: 'twitter', name: 'Twitter/X', icon: Twitter, color: 'bg-blue-500' },
    { id: 'linkedin', name: 'LinkedIn', icon: Linkedin, color: 'bg-blue-600' },
    { id: 'tiktok', name: 'TikTok', icon: Video, color: 'bg-black' },
    { id: 'youtube', name: 'YouTube', icon: Youtube, color: 'bg-red-500' },
    { id: 'facebook', name: 'Facebook', icon: FileText, color: 'bg-blue-700' },
    { id: 'pinterest', name: 'Pinterest', icon: Image, color: 'bg-rose-600' },
    { id: 'threads', name: 'Threads', icon: Link, color: 'bg-gray-700' },
    { id: 'snapchat', name: 'Snapchat', icon: Sparkles, color: 'bg-yellow-500' },
    { id: 'reddit', name: 'Reddit', icon: AlertCircle, color: 'bg-orange-600' },
    { id: 'bluesky', name: 'Bluesky', icon: Cloud, color: 'bg-sky-500' },
    { id: 'mastodon', name: 'Mastodon', icon: AtSign, color: 'bg-optimist-600' },
    { id: 'discord', name: 'Discord', icon: MessageSquare, color: 'bg-optimist-700' },
    { id: 'telegram', name: 'Telegram', icon: Send, color: 'bg-cyan-600' },
    { id: 'tumblr', name: 'Tumblr', icon: BookOpen, color: 'bg-blue-900' },
    { id: 'wordpress', name: 'WordPress', icon: Newspaper, color: 'bg-slate-700' },
    { id: 'twitch', name: 'Twitch', icon: Tv, color: 'bg-purple-700' },
  ]

  const togglePlatform = async (platformId: string) => {
    const newPlatforms = selectedPlatforms.includes(platformId)
      ? selectedPlatforms.filter(id => id !== platformId)
      : [...selectedPlatforms, platformId]
    
    setSelectedPlatforms(newPlatforms)

    // Save preferred platforms to user settings
    if (token && newPlatforms.length > 0) {
      try {
        await fetch('/api/user/preferred-platforms', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ preferredPlatforms: newPlatforms })
        })
      } catch (error) {
        console.error('Error saving preferred platforms:', error)
        // Don't show error to user, just log it
      }
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setMediaFiles([file])
    void sendVideo(file)
  }

  const sendVideo = async (file: File) => {
    const auth = tokenRef.current
    if (!auth) {
      setVideoUploadError('Sign in to save video')
      return
    }
    setVideoUploading(true)
    setVideoUploadError(null)
    setReadyVideo(null)
    try {
      const uploaded = await uploadFile(auth, file, file.name?.trim() || 'video.mp4')
      setReadyVideo(uploaded)
    } catch (err: unknown) {
      setVideoUploadError(err instanceof Error ? err.message : 'Could not save the video')
    } finally {
      setVideoUploading(false)
    }
  }

  const stopCamera = () => {
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop()
    }
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    recorderRef.current = null
    chunksRef.current = []
    setCameraOn(false)
    setRecording(false)
  }

  const startCamera = async () => {
    setVideoUploadError(null)
    if (!navigator.mediaDevices?.getUserMedia) {
      setVideoUploadError('This phone cannot record here. Use Upload.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 640 },
          height: { ideal: 360 },
          frameRate: { ideal: 15 },
        },
        audio: true,
      })
      streamRef.current = stream
      setCameraOn(true)
    } catch {
      setVideoUploadError('Allow camera and mic, then tap Record again.')
    }
  }

  const startRecording = () => {
    const stream = streamRef.current
    if (!stream) return
    chunksRef.current = []
    const mime = pickRecorderMime()
    let recorder: MediaRecorder
    try {
      const options: MediaRecorderOptions = mime ? { mimeType: mime } : {}
      options.videoBitsPerSecond = 250000
      options.audioBitsPerSecond = 64000
      recorder = new MediaRecorder(stream, options)
    } catch {
      try {
        recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream)
      } catch {
        setVideoUploadError('This phone cannot record here. Use Upload.')
        return
      }
    }
    recorderRef.current = recorder
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data)
    }
    recorder.onstop = () => {
      const type = recorder.mimeType || 'video/webm'
      const blob = new Blob(chunksRef.current, { type })
      const ext = type.includes('mp4') ? 'mp4' : 'webm'
      const file = new File([blob], `recording-${Date.now()}.${ext}`, { type })
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = null
      recorderRef.current = null
      chunksRef.current = []
      setCameraOn(false)
      setRecording(false)
      setMediaFiles([file])
      void sendVideo(file)
    }
    recorder.start(1000)
    setRecording(true)
  }

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop()
    }
  }

  const [isSaving, setIsSaving] = useState(false)
  const [isScheduling, setIsScheduling] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [showWelcome, setShowWelcome] = useState(false)
  const [publishResults, setPublishResults] = useState<{
    succeeded: string[]
    failed: string[]
    formattedByPlatform: Record<string, string>
  } | null>(null)

  const getPlatformName = (platformId: string) =>
    platforms.find((pl) => pl.id === platformId)?.name || platformId

  const formatForPlatform = (platformId: string, baseContent: string, baseHashtags: string) => {
    const normalizedHashtags = baseHashtags
      .split(/\s+/)
      .map((tag) => tag.trim())
      .filter(Boolean)
      .map((tag) => (tag.startsWith('#') ? tag : `#${tag}`))

    switch (platformId) {
      case 'twitter': {
        const maxChars = 280
        const hashtagBlock = normalizedHashtags.slice(0, 3).join(' ')
        const suffix = hashtagBlock ? `\n\n${hashtagBlock}` : ''
        const available = Math.max(0, maxChars - suffix.length)
        const text = baseContent.length > available ? `${baseContent.slice(0, Math.max(0, available - 1))}...` : baseContent
        return `${text}${suffix}`
      }
      case 'linkedin': {
        const hashtagBlock = normalizedHashtags.slice(0, 5).join(' ')
        return hashtagBlock ? `${baseContent}\n\n${hashtagBlock}` : baseContent
      }
      case 'instagram': {
        const hashtagBlock = normalizedHashtags.slice(0, 30).join(' ')
        return hashtagBlock ? `${baseContent}\n\n.\n.\n.\n${hashtagBlock}` : baseContent
      }
      case 'tiktok': {
        const hashtagBlock = normalizedHashtags.slice(0, 8).join(' ')
        return hashtagBlock ? `${baseContent}\n\n${hashtagBlock}` : baseContent
      }
      case 'youtube': {
        const title = baseContent.split('\n')[0].slice(0, 100)
        const descriptionBody = baseContent.slice(0, 5000)
        const hashtagBlock = normalizedHashtags.slice(0, 15).join(' ')
        return `Title: ${title}\n\nDescription:\n${descriptionBody}${hashtagBlock ? `\n\n${hashtagBlock}` : ''}`
      }
      case 'facebook': {
        const hashtagBlock = normalizedHashtags.slice(0, 10).join(' ')
        return hashtagBlock ? `${baseContent}\n\n${hashtagBlock}` : baseContent
      }
      case 'pinterest': {
        const hashtagBlock = normalizedHashtags.slice(0, 8).join(' ')
        const short = baseContent.slice(0, 500)
        return `Pin title: ${short.slice(0, 100)}\n\nPin description:\n${short}${hashtagBlock ? `\n\n${hashtagBlock}` : ''}`
      }
      case 'threads': {
        const hashtagBlock = normalizedHashtags.slice(0, 5).join(' ')
        return hashtagBlock ? `${baseContent}\n\n${hashtagBlock}` : baseContent
      }
      case 'snapchat': {
        const short = baseContent.slice(0, 250)
        const hashtagBlock = normalizedHashtags.slice(0, 4).join(' ')
        return hashtagBlock ? `${short}\n\n${hashtagBlock}` : short
      }
      case 'reddit': {
        const title = baseContent.split('\n')[0].slice(0, 140)
        const body = baseContent.slice(0, 40000)
        return `Reddit title: ${title}\n\nPost body:\n${body}`
      }
      case 'bluesky': {
        const maxChars = 300
        const hashtagBlock = normalizedHashtags.slice(0, 3).join(' ')
        const suffix = hashtagBlock ? `\n\n${hashtagBlock}` : ''
        const available = Math.max(0, maxChars - suffix.length)
        const text = baseContent.length > available ? `${baseContent.slice(0, Math.max(0, available - 1))}...` : baseContent
        return `${text}${suffix}`
      }
      case 'mastodon': {
        const hashtagBlock = normalizedHashtags.slice(0, 5).join(' ')
        const short = baseContent.slice(0, 500)
        return hashtagBlock ? `${short}\n\n${hashtagBlock}` : short
      }
      case 'discord': {
        const hashtagBlock = normalizedHashtags.slice(0, 5).join(' ')
        const short = baseContent.slice(0, 2000)
        return hashtagBlock ? `${short}\n\n${hashtagBlock}` : short
      }
      case 'telegram': {
        const hashtagBlock = normalizedHashtags.slice(0, 5).join(' ')
        const short = baseContent.slice(0, 4096)
        return hashtagBlock ? `${short}\n\n${hashtagBlock}` : short
      }
      case 'tumblr': {
        const hashtagBlock = normalizedHashtags.slice(0, 10).join(' ')
        return hashtagBlock ? `${baseContent}\n\n${hashtagBlock}` : baseContent
      }
      case 'wordpress': {
        const title = baseContent.split('\n')[0].slice(0, 100)
        const body = baseContent.slice(0, 50000)
        return `Title: ${title}\n\nContent:\n${body}`
      }
      case 'twitch': {
        const title = baseContent.split('\n')[0].replace(/\s+/g, ' ').trim().slice(0, 140)
        const note = baseContent.split('\n').slice(1).join(' ').trim().slice(0, 300)
        return note ? `Title: ${title}\n\nNote:\n${note}` : `Title: ${title}`
      }
      default:
        return normalizedHashtags.length > 0 ? `${baseContent}\n\n${normalizedHashtags.join(' ')}` : baseContent
    }
  }

  const createPost = async (status: 'draft' | 'scheduled' | 'published') => {
    // FREE PLAN RESTRICTION (skipped while free-build)
    if (!FREE_BUILD_PHASE && subscriptionTier === 'free') {
      alert('Post creation is not available on the free plan. The free plan is designed for learning and exploring CreatorFlow tools. Upgrade to a paid plan to create and publish posts.')
      router.push('/signup?plan=starter')
      return
    }

    if (!content.trim()) {
      alert('Please enter content for your post')
      return
    }

    if (selectedPlatforms.length === 0) {
      alert('Please select at least one platform')
      return
    }

    if (!token) {
      alert('You must be logged in to create a post')
      router.push('/signin')
      return
    }

    // Check post limit (skipped while free-build — banner says free while we build)
    if (!FREE_BUILD_PHASE && postInfo && postInfo.remaining <= 0 && status !== 'draft') {
      alert('You have reached your post limit. Please upgrade your plan.')
      router.push('/dashboard')
      return
    }

    // Combine content with hashtags
    const fullContent = hashtags.trim() 
      ? `${content.trim()}\n\n${hashtags.trim()}`
      : content.trim()

    // Create scheduled_at timestamp if scheduling
    let scheduled_at = null
    if (status === 'scheduled' && scheduledDate && scheduledTime) {
      const dateTime = new Date(`${scheduledDate}T${scheduledTime}`)
      if (!isNaN(dateTime.getTime())) {
        scheduled_at = dateTime.toISOString()
      } else {
        alert('Please select a valid date and time')
        return
      }
    }

    try {
      // Create post for each selected platform.
      // YouTube direct publishing uses the upload endpoint with a real file.
      const platformResults = await Promise.all(
        selectedPlatforms.map(async (platform) => {
          if (platform === 'youtube' && status === 'published') {
            const firstVideo = mediaFiles.find((file) => file.type.startsWith('video/'))
            if (!firstVideo) {
              return {
                platform,
                ok: false,
                result: { success: false, error: 'YouTube direct posting requires a video file upload.' }
              }
            }

            const titleLine = content.trim().split('\n').find((line) => line.trim().length > 0) || 'CreatorFlow Upload'
            const formData = new FormData()
            formData.append('file', firstVideo)
            formData.append('title', titleLine.slice(0, 100))
            formData.append('description', fullContent.slice(0, 5000))
            formData.append('privacyStatus', 'private')

            const response = await fetch('/api/publish/youtube', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`
              },
              body: formData
            })
            const result = await response.json()
            return { platform, ok: response.ok, result }
          }

          if (platform === 'snapchat' && status === 'published') {
            const firstMedia = mediaFiles[0]
            if (!firstMedia) {
              return {
                platform,
                ok: false,
                result: { success: false, error: 'Snapchat direct posting requires an image or video file upload.' }
              }
            }

            const formData = new FormData()
            formData.append('file', firstMedia)
            formData.append('caption', fullContent.slice(0, 250))

            const response = await fetch('/api/publish/snapchat', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`
              },
              body: formData
            })
            const responseText = await response.text()
            let result: any = null
            try {
              result = responseText ? JSON.parse(responseText) : null
            } catch {
              result = {
                success: false,
                error:
                  responseText?.trim()?.slice(0, 200) ||
                  `Snapchat publish failed (${response.status})`
              }
            }
            if (result && result.success === undefined && result.error) {
              result = { ...result, success: false }
            }
            return { platform, ok: response.ok && !!result?.success, result }
          }

          const response = await fetch('/api/posts', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              platform,
              content: fullContent,
              media_urls: [],
              scheduled_at,
              status
            })
          })
          const result = await response.json()
          return { platform, ok: response.ok, result }
        })
      )

      const succeeded: string[] = []
      const failedPlatformIds: string[] = []
      platformResults.forEach(({ platform, ok, result }) => {
        if (result?.success) succeeded.push(getPlatformName(platform))
        else {
          failedPlatformIds.push(platform)
          const errMsg = result?.error
          if (errMsg && !ok) {
            console.error(`Post failed for ${platform}:`, errMsg)
          }
        }
      })

      if (status === 'draft') {
        const platformNames = selectedPlatforms.map(p => platforms.find(pl => pl.id === p)?.name || p).join(', ')
        alert(`Draft saved successfully for ${platformNames}!`)
        router.push('/dashboard')
        return
      }
      if (status === 'scheduled') {
        const platformNames = selectedPlatforms.map(p => platforms.find(pl => pl.id === p)?.name || p).join(', ')
        alert(`Post scheduled for ${platformNames} on ${scheduledDate} at ${scheduledTime}!`)
        router.push('/dashboard')
        return
      }

      // Published
      if (failedPlatformIds.length > 0) {
        const failed = failedPlatformIds.map((platformId) => getPlatformName(platformId))
        const formattedByPlatform: Record<string, string> = {}
        failedPlatformIds.forEach((platformId) => {
          formattedByPlatform[getPlatformName(platformId)] = formatForPlatform(platformId, content.trim(), hashtags.trim())
        })
        setPublishResults({ succeeded, failed, formattedByPlatform })
        const firstError = platformResults.find((r) => !r.result?.success)?.result?.error
        if (succeeded.length > 0) {
          alert(`Posted to ${succeeded.join(', ')}. For ${failed.join(', ')}—copy below and paste into the app.`)
        } else {
          alert(
            firstError
              ? `Could not post: ${firstError}`
              : 'Post saved as draft. Copy below and paste into each platform to post.'
          )
        }
      } else {
        alert(`Post published successfully to ${succeeded.join(', ')}!`)
        router.push('/dashboard')
      }
    } catch (error: any) {
      console.error('Create post error:', error)
      alert(error.message || 'Failed to create post. Please try again.')
    }
  }

  const handleSave = async () => {
    const hasClip = Boolean(readyVideo || mediaFiles.length > 0 || cameraOn || recording)
    if (!content.trim() && !hasClip && !readyVideo) {
      alert('Type something or record a video first')
      return
    }
    const originalText = content.trim()
    const trimmedTitle = draftTitle.trim() || (!hasClip ? originalText.slice(0, 60) : '')
    if (!trimmedTitle) {
      alert('Type a title so you can find this later')
      return
    }
    if (!token) {
      alert('You must be logged in to save')
      router.push('/signin')
      return
    }
    if (videoUploading) {
      alert('Wait until the video finishes sending.')
      return
    }
    if ((mediaFiles.length > 0 || recording) && !readyVideo) {
      alert(videoUploadError || 'The video is not ready. Try Record again.')
      return
    }

    setIsSaving(true)
    try {
      const bodyContent = originalText || trimmedTitle
      const response = await fetch('/api/documents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: trimmedTitle,
          content: bodyContent,
          video_url: readyVideo?.video_url || null,
          video_filename: readyVideo?.video_filename || null,
          video_size_bytes: readyVideo?.video_size_bytes || null,
        }),
      })
      const result = await response.json()
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to save')
      }
      router.push('/saved')
    } catch (error: any) {
      alert(error.message || 'Failed to save. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleSchedule = async () => {
    if (!scheduledDate || !scheduledTime) {
      alert('Please select a date and time to schedule the post')
      return
    }
    setIsScheduling(true)
    try {
      await createPost('scheduled')
    } finally {
      setIsScheduling(false)
    }
  }

  const handlePublish = async () => {
    setIsPublishing(true)
    try {
      await createPost('published')
    } finally {
      setIsPublishing(false)
    }
  }

  const copyFormatted = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
  }

  useEffect(() => {
    tokenRef.current = token
  }, [token])

  useEffect(() => {
    if (!cameraOn || !liveVideoRef.current || !streamRef.current) return
    liveVideoRef.current.srcObject = streamRef.current
    liveVideoRef.current.play().catch(() => {})
  }, [cameraOn])

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      router.replace("/signup?next=/create")
    }
  }, [router])

  // Prefill from repurpose tool (Create post / Schedule CTAs)
  useEffect(() => {
    if (typeof window === 'undefined') return
    const from = searchParams.get('from')
    if (from !== 'repurpose') return
    const prefillContent = sessionStorage.getItem('creatorflow_repurpose_content')
    const prefillPlatform = sessionStorage.getItem('creatorflow_repurpose_platform')
    const prefillHashtags = sessionStorage.getItem('creatorflow_repurpose_hashtags')
    if (prefillContent) setContent(prefillContent)
    if (prefillPlatform) setSelectedPlatforms([prefillPlatform])
    if (prefillHashtags) setHashtags(prefillHashtags)
    const schedule = searchParams.get('schedule') === '1'
    if (schedule && !scheduledDate) {
      const d = new Date()
      d.setDate(d.getDate() + 1)
      setScheduledDate(d.toISOString().slice(0, 10))
      setScheduledTime('09:00')
    }
    sessionStorage.removeItem('creatorflow_repurpose_content')
    sessionStorage.removeItem('creatorflow_repurpose_platform')
    sessionStorage.removeItem('creatorflow_repurpose_hashtags')
  }, [searchParams])


  useEffect(() => {
    if (typeof window !== 'undefined') {
      setToken(localStorage.getItem('token') || '')
      try {
        const storedUser = localStorage.getItem('user')
        if (storedUser) {
          const userData = JSON.parse(storedUser)
          setUserEmail(userData.email || '')
        }
      } catch {
        setUserEmail('')
      }
    }

    // Fetch post usage info and preferred platforms
    const t = localStorage.getItem('token')
    if (t) {
      // Fetch post usage info (monthly limit / remaining from plan)
      fetch('/api/user/purchase-posts', {
        headers: {
          'Authorization': `Bearer ${t}`
        }
      })
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
          setPostInfo({
            monthlyLimit: data.monthlyLimit,
            purchased: 0,
            postsThisMonth: data.postsThisMonth || 0,
            totalAvailable: data.totalAvailable ?? (data.monthlyLimit ?? 0),
            remaining: data.remaining ?? 0
          })
        }
      })
      .catch(() => {})

      // Fetch preferred platforms
      fetch('/api/user/preferred-platforms', {
        headers: {
          'Authorization': `Bearer ${t}`
        }
      })
      .then(res => res.json())
      .then(data => {
        if (searchParams.get('from') === 'repurpose') return
        if (!data.error && data.preferredPlatforms && data.preferredPlatforms.length > 0) {
          setSelectedPlatforms(data.preferredPlatforms)
        }
      })
      .catch(err => console.error('Error fetching preferred platforms:', err))

      // Fetch subscription tier
      fetch('/api/subscription/manage', {
        headers: {
          'Authorization': `Bearer ${t}`
        }
      })
      .then(res => res.json())
      .then(data => {
        // Set subscription tier - if plan is null/undefined, default to 'free'
        const tier = data.plan || 'free'
        setSubscriptionTier(tier)
        console.log('Subscription tier set to:', tier)
      })
      .catch(err => {
        console.error('Error fetching subscription:', err)
        // On error, default to free plan
        setSubscriptionTier('free')
      })
    }
  }, [searchParams])

  useEffect(() => {
    const editId = searchParams.get('edit')
    if (!editId) return
    const auth = localStorage.getItem('token') || token
    if (!auth) return
    fetch('/api/posts', {
      headers: { Authorization: `Bearer ${auth}` }
    })
      .then((res) => res.json())
      .then((data) => {
        const post = (data.posts || []).find((p: { id: string }) => String(p.id) === String(editId))
        if (!post) return
        setContent(post.content || '')
        if (post.platform) setSelectedPlatforms([post.platform])
      })
      .catch(() => {})
  }, [searchParams, token])

  return (
    <div className="min-h-screen bg-optimist-950 text-white overflow-x-hidden">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-4 sm:px-6 py-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => router.push('/dashboard')}
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors shrink-0"
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl sm:text-2xl font-bold truncate">Create/Upload</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => router.push('/saved')}
              className="px-3 sm:px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm text-white"
            >
              Saved
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="px-3 sm:px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              title="Save original content to Documents by name"
              aria-label="Save original to Documents"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : 'Save Draft'}</span>
            </button>
            <button
              type="button"
              onClick={handleSchedule}
              disabled={isScheduling}
              className="px-3 sm:px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              aria-label="Schedule post"
            >
              <Calendar className="w-4 h-4" />
              <span>{isScheduling ? 'Scheduling...' : 'Schedule'}</span>
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={isPublishing}
              className="px-3 sm:px-4 py-2 bg-optimist-600 hover:bg-optimist-500 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              aria-label="Publish post"
            >
              <Send className="w-4 h-4" />
              <span>{isPublishing ? 'Publishing...' : 'Publish'}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-col overflow-x-hidden pb-8">
        <main className="flex-1 min-w-0 p-4 sm:p-6">
          <div className="max-w-4xl mx-auto space-y-6">

            <div className="bg-gray-800 p-4 sm:p-6 rounded-lg border border-gray-700">
              <h2 className="text-lg font-semibold text-white mb-3">How to create</h2>
              <ol className="space-y-2 text-sm text-gray-200 leading-relaxed">
                <li>1. Type what it&apos;s about, or tap <span className="font-semibold text-white">Write this for me</span>.</li>
                <li>2. Tap <span className="font-semibold text-white">Record</span> to shoot video, or <span className="font-semibold text-white">Upload</span> if you already have a file.</li>
                <li>3. Type a <span className="font-semibold text-white">title</span>, then tap <span className="font-semibold text-white">Save Draft</span> so you can come back and change it.</li>
                <li>4. Pick platforms, add hashtags if you want, then tap <span className="font-semibold text-white">Publish</span> or <span className="font-semibold text-white">Schedule</span>.</li>
              </ol>
            </div>

            {/* Content Editor */}
            <div className="bg-gray-800 p-4 sm:p-6 rounded-lg border border-gray-700">
              <h3 className="text-lg font-semibold mb-4">Write this for me</h3>
              <div className="mb-4">
                <WriteThisForMe token={token} onDraft={setContent} />
              </div>
              <div className="mb-4">
                <ClaudeWrite token={token} onDraft={setContent} locked={!canUsePaidTools(userEmail, subscriptionTier)} />
              </div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Type here, or tap Write this for me above."
                className="w-full h-40 bg-gray-700 border border-gray-600 rounded-lg p-4 text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-optimist-500 resize-none"
              />
            </div>

            <div className="bg-gray-800 p-4 sm:p-6 rounded-lg border border-gray-700">
              <label htmlFor="draft-title" className="mb-2 block text-sm font-medium text-white">
                Title
              </label>
              <input
                id="draft-title"
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder="Name this so you can find it later"
                className="w-full rounded-lg border border-gray-600 bg-gray-700 p-3 text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-optimist-500"
              />
            </div>

            {/* Media Upload */}
            <div className="bg-gray-800 p-4 sm:p-6 rounded-lg border border-gray-700">
              <h3 className="text-lg font-semibold mb-4">Video and photos</h3>
              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleFileUpload}
                className="hidden"
                id="media-upload"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={cameraOn ? stopCamera : startCamera}
                  className="flex flex-col items-center justify-center gap-2 rounded-lg border border-gray-600 bg-gray-700 px-4 py-6 text-center hover:bg-gray-600"
                >
                  <Camera className="h-8 w-8 text-white" />
                  <span className="font-medium text-white">{cameraOn ? 'Close camera' : 'Record'}</span>
                  <span className="text-sm text-gray-200">Uses your camera here</span>
                </button>
                <label
                  htmlFor="media-upload"
                  className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-gray-600 bg-gray-700 px-4 py-6 text-center hover:bg-gray-600"
                >
                  <Image className="h-8 w-8 text-white" />
                  <span className="font-medium text-white">Upload</span>
                  <span className="text-sm text-gray-200">Pick a file you already have</span>
                </label>
              </div>
              {cameraOn && (
                <div className="mt-4 overflow-hidden rounded-lg border border-gray-600 bg-black">
                  <video ref={liveVideoRef} muted playsInline autoPlay className="w-full max-h-64 bg-black" />
                  <div className="flex gap-2 p-3 bg-gray-800">
                    {!recording ? (
                      <button type="button" onClick={startRecording} className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white">
                        Start video
                      </button>
                    ) : (
                      <button type="button" onClick={stopRecording} className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white">
                        Stop video
                      </button>
                    )}
                  </div>
                </div>
              )}
              {videoUploading && <p className="mt-3 text-sm text-white">Sending video…</p>}
              {readyVideo && !videoUploading && <p className="mt-3 text-sm text-teal-200">Video ready</p>}
              {videoUploadError && <p className="mt-3 text-sm text-red-400">{videoUploadError}</p>}
              {mediaFiles.length > 0 && (
                <div className="mt-4 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {mediaFiles.map((file, index) => {
                      const preview = URL.createObjectURL(file)
                      return (
                        <div key={`${file.name}-${file.size}-${index}`} className="relative overflow-hidden rounded-lg bg-gray-700">
                          {file.type.startsWith('video/') ? (
                            <video src={preview} controls playsInline className="w-full max-h-64 bg-black" />
                          ) : file.type.startsWith('image/') ? (
                            <img src={preview} alt={file.name} className="w-full max-h-64 object-contain bg-black" />
                          ) : (
                            <p className="p-4 text-sm text-white">{file.name}</p>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setMediaFiles((prev) => prev.filter((_, i) => i !== index))
                              setReadyVideo(null)
                            }}
                            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white"
                            aria-label="Remove"
                          >
                            ×
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-gray-800 p-4 sm:p-6 rounded-lg border border-gray-700">
              <h3 className="text-lg font-semibold mb-4">Platforms</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {platforms.map((platform) => {
                  const Icon = platform.icon
                  const selected = selectedPlatforms.includes(platform.id)
                  return (
                    <button
                      key={platform.id}
                      type="button"
                      onClick={() => togglePlatform(platform.id)}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                        selected
                          ? 'border-optimist-500 bg-optimist-600/30 text-white'
                          : 'border-gray-600 bg-gray-700 text-gray-200 hover:bg-gray-600'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{platform.name}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="bg-gray-800 p-4 sm:p-6 rounded-lg border border-gray-700">
              <label htmlFor="post-hashtags" className="mb-2 flex items-center gap-2 text-sm font-medium text-white">
                <Hash className="h-4 w-4" />
                Hashtags
              </label>
              <input
                id="post-hashtags"
                type="text"
                value={hashtags}
                onChange={(e) => setHashtags(e.target.value)}
                placeholder="#creator #tips"
                className="w-full rounded-lg border border-gray-600 bg-gray-700 p-3 text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-optimist-500"
              />
            </div>

            <div className="bg-gray-800 p-4 sm:p-6 rounded-lg border border-gray-700">
              <h3 className="text-lg font-semibold mb-4">Schedule</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="schedule-date" className="mb-2 block text-sm text-gray-200">Date</label>
                  <input
                    id="schedule-date"
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full rounded-lg border border-gray-600 bg-gray-700 p-3 text-white"
                  />
                </div>
                <div>
                  <label htmlFor="schedule-time" className="mb-2 block text-sm text-gray-200">Time</label>
                  <input
                    id="schedule-time"
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full rounded-lg border border-gray-600 bg-gray-700 p-3 text-white"
                  />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleSchedule}
                  disabled={isScheduling}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm disabled:opacity-50"
                >
                  {isScheduling ? 'Scheduling...' : 'Schedule'}
                </button>
                <button
                  type="button"
                  onClick={handlePublish}
                  disabled={isPublishing}
                  className="px-4 py-2 bg-optimist-600 hover:bg-optimist-500 rounded-lg text-sm disabled:opacity-50"
                >
                  {isPublishing ? 'Publishing...' : 'Publish'}
                </button>
              </div>
            </div>

            {publishResults && (
              <div className="bg-gray-800 p-4 sm:p-6 rounded-lg border border-gray-700 space-y-3">
                <h3 className="text-lg font-semibold">Publish results</h3>
                {publishResults.succeeded.length > 0 && (
                  <p className="text-sm text-teal-200">Posted to {publishResults.succeeded.join(', ')}</p>
                )}
                {publishResults.failed.map((name) => (
                  <div key={name} className="rounded-lg border border-gray-600 bg-gray-900 p-3 space-y-2">
                    <p className="text-sm font-medium text-white">{name}</p>
                    <pre className="whitespace-pre-wrap text-sm text-gray-200">{publishResults.formattedByPlatform[name]}</pre>
                    <button
                      type="button"
                      onClick={() => copyFormatted(publishResults.formattedByPlatform[name] || '')}
                      className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm"
                    >
                      Copy formatted
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

export default function CreatePost() {
  return (
    <Suspense fallback={null}>
      <CreatePostInner />
    </Suspense>
  )
}
