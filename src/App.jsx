import { useEffect, useRef, useState } from 'react'
import './App.css'

const LOCATIONS = [
  {
    id: 1,
    name: '창의학습관',
    lat: 36.37043458074868,
    lng: 127.36249594860514,
    address: '한국과학기술원 창의학습관'
  },
  {
    id: 2,
    name: 'E3-2',
    lat: 36.36882106401056,
    lng: 127.36485356281456,
    address: '한국과학기술원 E3-2'
  },
  {
    id: 3,
    name: '성실관',
    lat: 36.374225955125624,
    lng: 127.35886674358728,
    address: '한국과학기술원 성실관'
  },
  {
    id: 4,
    name: '학술문화관',
    lat: 36.36938216380639,
    lng: 127.36259413971415,
    address: '한국과학기술원 학술문화관'
  },
  {
    id: 5,
    name: 'N1',
    lat: 36.3742,
    lng: 127.3655,
    address: '한국과학기술원 N1'
  },
  {
    id: 6,
    name: '미르관',
    lat: 36.37045498662101,
    lng: 127.35570703429934,
    address: '한국과학기술원 미르관'
  },
  {
    id: 7,
    name: 'E16',
    lat: 36.37160856228259,
    lng: 127.36168514204005,
    address: '한국과학기술원 E16'
  },
  {
    id: 8,
    name: 'E6',
    lat: 36.36974341827391,
    lng: 127.3645570052655,
    address: '한국과학기술원 E6'
  },
  {
    id: 9,
    name: '희망관',
    lat: 36.36825708822998,
    lng: 127.35689489218889,
    address: '한국과학기술원 희망관'
  }
]

function App() {
  const mapContainer = useRef(null)
  const mapRef = useRef(null)
  const markersRef = useRef([])
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [inventory, setInventory] = useState({
    1: { available: 12, total: 20 },
    2: { available: 8, total: 15 },
    3: { available: 15, total: 20 },
    4: { available: 10, total: 18 },
    5: { available: 20, total: 30 },
    6: { available: 15, total: 25 },
    7: { available: 5, total: 10 },
    8: { available: 12, total: 20 },
    9: { available: 8, total: 15 }
  })
  const [isRenting, setIsRenting] = useState(false)
  const [rentalStartTime, setRentalStartTime] = useState(null)
  const [elapsedTime, setElapsedTime] = useState('00:00:00')
  const [currentCost, setCurrentCost] = useState(0)

  useEffect(() => {
    let interval
    if (isRenting && rentalStartTime) {
      interval = setInterval(() => {
        const now = new Date()
        const diff = now - rentalStartTime

        const hours = Math.floor(diff / 3600000)
        const minutes = Math.floor((diff % 3600000) / 60000)
        const seconds = Math.floor((diff % 60000) / 1000)

        const totalMinutes = Math.floor(diff / 60000)
        let cost = 500
        if (totalMinutes > 5) {
          cost += (totalMinutes - 5) * 50
        }
        setCurrentCost(cost)

        setElapsedTime(
          `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
        )
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isRenting, rentalStartTime])

  useEffect(() => {
    if (window.kakao && window.kakao.maps) {
      console.log('Kakao Map initializing...')
      const container = mapContainer.current
      const options = {
        center: new window.kakao.maps.LatLng(36.3725, 127.3600),
        level: 3
      }
      const map = new window.kakao.maps.Map(container, options)
      mapRef.current = map

      // KAIST 경계 좌표 (상세)
      const kaistPath = [
        new window.kakao.maps.LatLng(36.36307236169658, 127.35936993069845), // 북서쪽 (교직원 숙소 인근)
        new window.kakao.maps.LatLng(36.369709119679534, 127.35499883666316), // 북쪽 (기숙사 인근)
        new window.kakao.maps.LatLng(36.37159277691502, 127.35492939111262), // 북동쪽 (N1 인근)
        new window.kakao.maps.LatLng(36.376401356115586, 127.35616594106892), // 동쪽 (갑천변 북쪽)
        new window.kakao.maps.LatLng(36.376023809191054, 127.36581572608524), // 동쪽 (갑천변 남쪽)
        new window.kakao.maps.LatLng(36.3750074792458, 127.36710286860081), // 남쪽 (정문)
        new window.kakao.maps.LatLng(36.372409296246985, 127.36801557099946), // 남서쪽 (서측 쪽문)
        new window.kakao.maps.LatLng(36.37105666486949, 127.36829892598125), // 서쪽 (W2 인근)
        new window.kakao.maps.LatLng(36.36932845630071, 127.37055282122635), // 서쪽 (W2 인근)
        new window.kakao.maps.LatLng(36.36534673425136, 127.36421614810904), // 서쪽 (W2 인근)
      ]

      // 전체 지도 영역 (바깥쪽)
      const outerPath = [
        new window.kakao.maps.LatLng(38, 126),
        new window.kakao.maps.LatLng(38, 129),
        new window.kakao.maps.LatLng(35, 129),
        new window.kakao.maps.LatLng(35, 126)
      ]

      // 폴리곤 생성 (전체 영역에서 KAIST 영역을 뺌 - 구멍 뚫기)
      const polygon = new window.kakao.maps.Polygon({
        map: map,
        path: [outerPath, kaistPath], // 첫 번째가 외곽, 두 번째가 내부 홀
        strokeWeight: 0,
        fillColor: '#000000',
        fillOpacity: 0.6
      })

      // 지도 클릭 이벤트
      window.kakao.maps.event.addListener(map, 'click', (mouseEvent) => {
        const latlng = mouseEvent.latLng
        console.log(`클릭한 위치의 좌표: 위도(${latlng.getLat()}), 경도(${latlng.getLng()})`)
      })

      // 마커 생성
      LOCATIONS.forEach((location) => {
        const markerPosition = new window.kakao.maps.LatLng(location.lat, location.lng)

        // 커스텀 마커 이미지 생성
        const svgString = '<svg width="40" height="50" xmlns="http://www.w3.org/2000/svg"><circle cx="20" cy="20" r="18" fill="#667eea" stroke="#fff" stroke-width="2"/><text x="20" y="26" font-family="Arial" font-size="20" fill="white" text-anchor="middle">☂</text></svg>'
        const encodedSvg = encodeURIComponent(svgString)
        const imageSrc = 'data:image/svg+xml,' + encodedSvg
        const imageSize = new window.kakao.maps.Size(40, 50)
        const imageOption = { offset: new window.kakao.maps.Point(20, 50) }
        const markerImage = new window.kakao.maps.MarkerImage(imageSrc, imageSize, imageOption)

        const marker = new window.kakao.maps.Marker({
          position: markerPosition,
          image: markerImage,
          map: map
        })

        // 마커 클릭 이벤트
        window.kakao.maps.event.addListener(marker, 'click', () => {
          setSelectedLocation(location)
        })

        markersRef.current.push(marker)
      })
    }
  }, [])

  const handleRent = (locationId) => {
    if (isRenting) {
      alert('이미 우산을 대여중입니다. 반납 후 다시 대여해주세요.')
      return
    }

    if (inventory[locationId].available > 0) {
      setInventory(prev => ({
        ...prev,
        [locationId]: {
          ...prev[locationId],
          available: prev[locationId].available - 1
        }
      }))
      setIsRenting(true)
      setRentalStartTime(new Date())
      setCurrentCost(500)
      alert('우산 대여가 완료되었습니다!')
    } else {
      alert('대여 가능한 우산이 없습니다.')
    }
  }

  const handleReturn = (locationId) => {
    if (isRenting) {
      const currentLocation = inventory[locationId]
      if (currentLocation.available >= currentLocation.total) {
        alert('이 대여소는 우산이 가득 차서 반납할 수 없습니다.')
        return
      }

      // 비용 계산
      const now = new Date()
      const diff = now - rentalStartTime
      const totalMinutes = Math.floor(diff / 60000)
      let cost = 500
      if (totalMinutes > 5) {
        cost += (totalMinutes - 5) * 50
      }

      setInventory(prev => ({
        ...prev,
        [locationId]: {
          ...prev[locationId],
          available: prev[locationId].available + 1
        }
      }))
      setIsRenting(false)
      setRentalStartTime(null)
      setElapsedTime('00:00:00')
      setCurrentCost(0)
      alert(`우산 반납이 완료되었습니다!\n\n⏱ 이용 시간: ${totalMinutes}분\n💰 결제 금액: ${cost}원`)
    } else {
      alert('반납할 우산이 없습니다.')
    }
  }

  const getLocationInventory = (locationId) => {
    return inventory[locationId] || { available: 0, total: 0 }
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>☂ 공유 우산 서비스</h1>
        <p className="subtitle">KAIST 캠퍼스 우산 대여/반납</p>
        {isRenting && (
          <div className="status-container">
            <div className="status-badge">
              ☂ 우산 대여중
            </div>
            <div className="timer-badge">
              ⏱ {elapsedTime} <span style={{ opacity: 0.5, margin: '0 8px' }}>|</span> 💰 {currentCost}원
            </div>
          </div>
        )}
      </header>

      <div className="main-content">
        <div ref={mapContainer} className="map-container"></div>

        {selectedLocation && (
          <div className="location-panel">
            <button
              className="close-btn"
              onClick={() => setSelectedLocation(null)}
            >
              ✕
            </button>

            <div className="location-header">
              <h2>{selectedLocation.name}</h2>
              <p className="location-address">{selectedLocation.address}</p>
            </div>

            <div className="inventory-card">
              <div className="inventory-header">
                <span className="inventory-icon">📊</span>
                <span>실시간 재고 현황</span>
              </div>
              <div className="inventory-stats">
                <div className="stat-item">
                  <div className="stat-value">{getLocationInventory(selectedLocation.id).available}</div>
                  <div className="stat-label">대여 가능</div>
                </div>
                <div className="stat-divider"></div>
                <div className="stat-item">
                  <div className="stat-value">{getLocationInventory(selectedLocation.id).total}</div>
                  <div className="stat-label">전체 수량</div>
                </div>
              </div>
              <div className="inventory-bar">
                <div
                  className="inventory-fill"
                  style={{
                    width: `${(getLocationInventory(selectedLocation.id).available / getLocationInventory(selectedLocation.id).total) * 100}%`
                  }}
                ></div>
              </div>
            </div>

            <div className="action-buttons">
              <button
                className="action-btn rent-btn"
                onClick={() => handleRent(selectedLocation.id)}
                disabled={getLocationInventory(selectedLocation.id).available === 0 || isRenting}
              >
                <span className="btn-icon">☂</span>
                <span>우산 대여</span>
              </button>

              <button
                className="action-btn return-btn"
                onClick={() => handleReturn(selectedLocation.id)}
                disabled={!isRenting || getLocationInventory(selectedLocation.id).available >= getLocationInventory(selectedLocation.id).total}
              >
                <span className="btn-icon">↩</span>
                <span>우산 반납</span>
              </button>
            </div>

            {isRenting && (
              <div className="rental-info">
                <span className="rental-badge">
                  현재 우산을 대여중입니다
                </span>
              </div>
            )}
          </div>
        )}

        {!selectedLocation && (
          <div className="info-overlay">
            <p>📍 지도에서 우산 대여소를 클릭하세요</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
