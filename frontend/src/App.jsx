import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FiDownload, FiRefreshCw, FiZap, FiImage, FiSettings,
  FiCopy, FiShare2, FiMaximize2, FiGrid, FiStar,
  FiSliders, FiClock, FiTrendingUp, FiAperture
} from 'react-icons/fi'
import './App.css'

function App() {
  const [prompt, setPrompt] = useState('')
  const [negativePrompt, setNegativePrompt] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedImages, setGeneratedImages] = useState([])
  const [imageHistory, setImageHistory] = useState([])
  const [error, setError] = useState(null)
  const [modelStatus, setModelStatus] = useState('checking')
  const [generationTime, setGenerationTime] = useState(null)
  const [selectedPreset, setSelectedPreset] = useState(null)
  const [selectedStyle, setSelectedStyle] = useState(null)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [presets, setPresets] = useState([])
  const [styles, setStyles] = useState([])
  const [settings, setSettings] = useState({
    steps: 1,
    width: 512,
    height: 512,
    seed: '',
    batch_size: 1
  })
  const [activeTab, setActiveTab] = useState('create')
  const canvasRef = useRef(null)

  // Check model status on mount
  useEffect(() => {
    checkModelStatus()
    loadPresets()
    loadStyles()
    
    // Animated background
    const interval = setInterval(() => {
      if (canvasRef.current) {
        animateBackground()
      }
    }, 50)
    
    return () => clearInterval(interval)
  }, [])

  const animateBackground = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    
    // Create gradient animation
    const time = Date.now() * 0.001
    const gradient = ctx.createLinearGradient(
      0, 0, 
      canvas.width, canvas.height
    )
    
    gradient.addColorStop(0, `hsla(${280 + Math.sin(time) * 20}, 70%, 50%, 0.1)`)
    gradient.addColorStop(0.5, `hsla(${260 + Math.cos(time) * 20}, 70%, 50%, 0.1)`)
    gradient.addColorStop(1, `hsla(${300 + Math.sin(time * 0.5) * 20}, 70%, 50%, 0.1)`)
    
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }

  const checkModelStatus = async () => {
    try {
      const response = await fetch('http://localhost:8001/health')
      const data = await response.json()
      setModelStatus(data.model_loaded ? 'ready' : 'loading')
      
      if (!data.model_loaded && data.progress?.loading) {
        // Poll for progress
        setTimeout(checkModelStatus, 1000)
      }
    } catch (err) {
      setModelStatus('error')
      setTimeout(checkModelStatus, 5000)
    }
  }

  const loadPresets = async () => {
    try {
      const response = await fetch('http://localhost:8001/presets')
      const data = await response.json()
      setPresets(data.presets)
    } catch (err) {
      console.error('Failed to load presets:', err)
    }
  }

  const loadStyles = async () => {
    try {
      const response = await fetch('http://localhost:8001/styles')
      const data = await response.json()
      setStyles(data.styles)
    } catch (err) {
      console.error('Failed to load styles:', err)
    }
  }

  const generateImage = async () => {
    if (!prompt.trim()) {
      setError('Enter a prompt to generate magic!')
      return
    }

    if (modelStatus !== 'ready') {
      setError('Model is still loading. Please wait...')
      return
    }

    setIsGenerating(true)
    setError(null)
    setGenerationTime(null)
    
    try {
      const fullPrompt = selectedStyle 
        ? `${prompt}, ${selectedStyle.prompt}`
        : prompt

      const response = await fetch('http://localhost:8001/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: fullPrompt,
          negative_prompt: negativePrompt,
          ...settings,
          seed: settings.seed ? parseInt(settings.seed) : null
        })
      })

      const data = await response.json()
      
      if (data.success) {
        setGeneratedImages(data.images)
        setGenerationTime(data.generation_time)
        
        // Add to history
        const historyItem = {
          id: Date.now(),
          images: data.images,
          prompt: fullPrompt,
          settings: data.settings,
          timestamp: new Date().toISOString(),
          generation_time: data.generation_time
        }
        setImageHistory(prev => [historyItem, ...prev].slice(0, 50))
      } else {
        setError(data.error || 'Failed to generate image')
      }
    } catch (err) {
      setError('Connection failed. Make sure the backend is running.')
      console.error(err)
    } finally {
      setIsGenerating(false)
    }
  }

  const handlePresetSelect = (preset) => {
    setSelectedPreset(preset)
    setSettings(prev => ({
      ...prev,
      steps: preset.steps,
      width: preset.width,
      height: preset.height
    }))
  }

  const handleStyleSelect = (style) => {
    setSelectedStyle(style === selectedStyle ? null : style)
  }

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const downloadImage = (imageUrl, index = 0) => {
    const link = document.createElement('a')
    link.href = imageUrl
    link.download = `ai-art-${Date.now()}-${index}.png`
    link.click()
  }

  const copyPrompt = (text) => {
    navigator.clipboard.writeText(text)
    // Show toast notification
    setError('Prompt copied to clipboard!')
    setTimeout(() => setError(null), 2000)
  }

  const randomizeSettings = () => {
    setSettings({
      steps: Math.floor(Math.random() * 4) + 1,
      width: [512, 768, 1024][Math.floor(Math.random() * 3)],
      height: [512, 768, 1024][Math.floor(Math.random() * 3)],
      seed: Math.floor(Math.random() * 1000000),
      batch_size: 1
    })
  }

  return (
    <div className="app">
      <canvas ref={canvasRef} className="background-canvas" />
      
      <motion.header 
        className="app-header"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="header-content">
          <div className="logo-section">
            <motion.div 
              className="logo"
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <FiAperture size={32} />
            </motion.div>
            <div>
              <h1>SDXL Turbo Studio</h1>
              <p className="subtitle">Lightning-fast AI art generation on Apple Silicon</p>
            </div>
          </div>
          
          <div className="status-indicator">
            <motion.div 
              className={`status-dot ${modelStatus}`}
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <span className="status-text">
              {modelStatus === 'ready' ? 'Model Ready' : 
               modelStatus === 'loading' ? 'Loading Model...' : 
               'Connecting...'}
            </span>
          </div>
        </div>
      </motion.header>

      <div className="main-container">
        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'create' ? 'active' : ''}`}
            onClick={() => setActiveTab('create')}
          >
            <FiZap /> Create
          </button>
          <button 
            className={`tab ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            <FiClock /> History
          </button>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'create' ? (
            <motion.div 
              key="create"
              className="create-view"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="controls-section">
                <div className="prompt-container">
                  <label className="prompt-label">
                    <FiImage /> Describe your vision
                  </label>
                  <textarea
                    className="prompt-input"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="A majestic dragon soaring through clouds at sunset, fantasy art style..."
                    rows="3"
                    disabled={isGenerating}
                  />
                  
                  {showAdvanced && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                    >
                      <label className="prompt-label">
                        Negative Prompt (what to avoid)
                      </label>
                      <textarea
                        className="negative-prompt-input"
                        value={negativePrompt}
                        onChange={(e) => setNegativePrompt(e.target.value)}
                        placeholder="blurry, low quality, distorted..."
                        rows="2"
                        disabled={isGenerating}
                      />
                    </motion.div>
                  )}
                </div>

                <div className="styles-section">
                  <label className="section-label">
                    <FiStar /> Art Styles
                  </label>
                  <div className="style-grid">
                    {styles.map((style) => (
                      <motion.button
                        key={style.name}
                        className={`style-chip ${selectedStyle?.name === style.name ? 'active' : ''}`}
                        onClick={() => handleStyleSelect(style)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {style.name}
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div className="presets-section">
                  <label className="section-label">
                    <FiTrendingUp /> Quality Presets
                  </label>
                  <div className="preset-grid">
                    {presets.map((preset) => (
                      <motion.button
                        key={preset.name}
                        className={`preset-card ${selectedPreset?.name === preset.name ? 'active' : ''}`}
                        onClick={() => handlePresetSelect(preset)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="preset-name">{preset.name}</div>
                        <div className="preset-details">
                          {preset.steps} steps • {preset.width}×{preset.height}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div className="settings-section">
                  <div className="settings-header">
                    <label className="section-label">
                      <FiSliders /> Fine Controls
                    </label>
                    <button 
                      className="toggle-advanced"
                      onClick={() => setShowAdvanced(!showAdvanced)}
                    >
                      {showAdvanced ? 'Hide' : 'Show'} Advanced
                    </button>
                  </div>
                  
                  <div className="settings-grid">
                    <div className="setting-item">
                      <label>Steps: {settings.steps}</label>
                      <input
                        type="range"
                        min="1"
                        max="8"
                        value={settings.steps}
                        onChange={(e) => handleSettingChange('steps', parseInt(e.target.value))}
                        disabled={isGenerating}
                      />
                    </div>

                    <div className="setting-item">
                      <label>Width: {settings.width}px</label>
                      <select
                        value={settings.width}
                        onChange={(e) => handleSettingChange('width', parseInt(e.target.value))}
                        disabled={isGenerating}
                      >
                        <option value="512">512</option>
                        <option value="768">768</option>
                        <option value="1024">1024</option>
                      </select>
                    </div>

                    <div className="setting-item">
                      <label>Height: {settings.height}px</label>
                      <select
                        value={settings.height}
                        onChange={(e) => handleSettingChange('height', parseInt(e.target.value))}
                        disabled={isGenerating}
                      >
                        <option value="512">512</option>
                        <option value="768">768</option>
                        <option value="1024">1024</option>
                      </select>
                    </div>

                    <div className="setting-item">
                      <label>Seed</label>
                      <input
                        type="number"
                        value={settings.seed}
                        onChange={(e) => handleSettingChange('seed', e.target.value)}
                        placeholder="Random"
                        disabled={isGenerating}
                      />
                    </div>

                    {showAdvanced && (
                      <div className="setting-item">
                        <label>Batch: {settings.batch_size}</label>
                        <input
                          type="range"
                          min="1"
                          max="4"
                          value={settings.batch_size}
                          onChange={(e) => handleSettingChange('batch_size', parseInt(e.target.value))}
                          disabled={isGenerating}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="action-buttons">
                  <motion.button 
                    className="generate-btn primary"
                    onClick={generateImage}
                    disabled={isGenerating || modelStatus !== 'ready'}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isGenerating ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        >
                          <FiRefreshCw />
                        </motion.div>
                        Generating Magic...
                      </>
                    ) : (
                      <>
                        <FiZap /> Generate
                      </>
                    )}
                  </motion.button>

                  <motion.button 
                    className="randomize-btn"
                    onClick={randomizeSettings}
                    disabled={isGenerating}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <FiRefreshCw /> Randomize
                  </motion.button>
                </div>

                {error && (
                  <motion.div 
                    className={`message ${error.includes('copied') ? 'success' : 'error'}`}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    {error}
                  </motion.div>
                )}

                {generationTime && (
                  <motion.div 
                    className="generation-stats"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <FiZap /> Generated in {generationTime.toFixed(2)} seconds
                  </motion.div>
                )}
              </div>

              <div className="output-section">
                <AnimatePresence>
                  {isGenerating ? (
                    <motion.div 
                      className="loading-state"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <div className="loading-animation">
                        <motion.div
                          className="loading-ring"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        />
                        <motion.div
                          className="loading-ring secondary"
                          animate={{ rotate: -360 }}
                          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                        />
                      </div>
                      <p className="loading-text">Creating your masterpiece...</p>
                      <p className="loading-subtext">SDXL Turbo • 3-5 seconds</p>
                    </motion.div>
                  ) : generatedImages.length > 0 ? (
                    <motion.div 
                      className="images-container"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                    >
                      {generatedImages.map((image, index) => (
                        <motion.div 
                          key={index}
                          className="image-wrapper"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <img src={image} alt={`Generated ${index + 1}`} />
                          <div className="image-actions">
                            <motion.button
                              className="action-btn"
                              onClick={() => downloadImage(image, index)}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <FiDownload />
                            </motion.button>
                            <motion.button
                              className="action-btn"
                              onClick={() => copyPrompt(prompt)}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <FiCopy />
                            </motion.button>
                            <motion.button
                              className="action-btn"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <FiMaximize2 />
                            </motion.button>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div 
                      className="empty-state"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <FiImage size={64} />
                      <h3>Ready to Create</h3>
                      <p>Enter a prompt and watch the magic happen</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="history"
              className="history-view"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              {imageHistory.length > 0 ? (
                <div className="history-grid">
                  {imageHistory.map((item) => (
                    <motion.div 
                      key={item.id}
                      className="history-item"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      whileHover={{ scale: 1.02 }}
                    >
                      <img src={item.images[0]} alt="History" />
                      <div className="history-info">
                        <p className="history-prompt">{item.prompt}</p>
                        <p className="history-time">
                          {new Date(item.timestamp).toLocaleTimeString()} • 
                          {item.generation_time?.toFixed(2)}s
                        </p>
                      </div>
                      <div className="history-actions">
                        <button onClick={() => {
                          setPrompt(item.prompt)
                          setSettings(item.settings)
                          setActiveTab('create')
                        }}>
                          <FiRefreshCw /> Reuse
                        </button>
                        <button onClick={() => downloadImage(item.images[0])}>
                          <FiDownload />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <FiClock size={64} />
                  <h3>No History Yet</h3>
                  <p>Your generated images will appear here</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default App