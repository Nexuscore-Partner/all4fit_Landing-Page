// 상세 페이지 공통 기능
import { store } from './store.js';
import UIComponents from './ui.js';

export class DetailManager {
  constructor(options = {}) {
    this.type = options.type;
    this.container = options.container;
    this.id = this.getIdFromUrl();
    
    this.init();
  }

  async init() {
    if (!this.id) {
      this.showError('잘못된 접근입니다.');
      return;
    }

    await this.loadAndRender();
  }

  // URL에서 ID 추출
  getIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
  }

  // 데이터 로드 및 렌더링
  async loadAndRender() {
    try {
      UIComponents.showLoading(this.container);

      const item = await store.findById(this.type, this.id);
      
      if (!item) {
        this.showError('요청한 정보를 찾을 수 없습니다.');
        return;
      }

      this.renderDetail(item);
      
      // 관련 데이터 로드
      await this.loadRelatedData(item);

    } catch (error) {
      console.error('Detail load error:', error);
      this.showError('정보를 불러오는 중 오류가 발생했습니다.');
    }
  }

  // 에러 표시
  showError(message) {
    UIComponents.showError(this.container, message, () => {
      window.history.back();
    });
  }

  // 상세 정보 렌더링 (하위 클래스에서 구현)
  renderDetail(item) {
    this.container.innerHTML = `
      <div class="detail-content">
        <h1>${item.title || item.name}</h1>
        <p>${item.description || item.bio || ''}</p>
      </div>
    `;
  }

  // 관련 데이터 로드 (하위 클래스에서 구현)
  async loadRelatedData(item) {
    // Override in subclasses
  }

  // 이미지 갤러리 렌더링
  renderImageGallery(images, title) {
    if (!images || images.length === 0) return '';

    return `
      <div class="image-gallery">
        <div class="main-image">
          <img src="${images[0]}" alt="${title}" loading="lazy">
        </div>
        ${images.length > 1 ? `
          <div class="thumbnail-list">
            ${images.map((img, index) => `
              <img src="${img}" alt="${title} ${index + 1}" 
                   class="thumbnail ${index === 0 ? 'active' : ''}" 
                   data-index="${index}" loading="lazy">
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  // 이미지 갤러리 이벤트 설정
  setupImageGallery() {
    const gallery = this.container.querySelector('.image-gallery');
    if (!gallery) return;

    const mainImage = gallery.querySelector('.main-image img');
    const thumbnails = gallery.querySelectorAll('.thumbnail');

    thumbnails.forEach(thumb => {
      thumb.addEventListener('click', () => {
        const index = parseInt(thumb.dataset.index);
        mainImage.src = thumb.src;
        
        thumbnails.forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      });
    });
  }


  // 리뷰 섹션 렌더링
  renderReviewsSection(item) {
    return `
      <div class="reviews-section">
        <div class="reviews-header">
          <h3>리뷰 (${item.reviewCount || 0})</h3>
          <div class="rating-summary">
            <span class="rating-score">${item.rating || 0}</span>
            <div class="rating-stars">${'★'.repeat(Math.round(item.rating || 0))}</div>
          </div>
        </div>
        <div class="reviews-list" id="reviewsList">
          <!-- 리뷰 목록이 여기에 로드됩니다 -->
        </div>
      </div>
    `;
  }
}

// 체육시설 상세 매니저
export class FacilityDetailManager extends DetailManager {
  constructor(container) {
    super({ type: 'facilities', container });
  }

  renderDetail(facility) {
    this.container.innerHTML = `
      <div class="facility-detail">
        <div class="detail-header">
          <div class="breadcrumb">
            <a href="/facilities/">체육시설</a> > <span>${facility.name}</span>
          </div>
          <h1>${facility.name}</h1>
          <div class="facility-meta">
            <span class="category">${facility.category}</span>
            <span class="rating">⭐ ${facility.rating} (${facility.reviewCount})</span>
            <span class="status ${facility.status}">${facility.status === 'active' ? '운영중' : '휴업'}</span>
          </div>
        </div>

        <div class="detail-content">
          <div class="main-content">
            ${this.renderImageGallery(facility.images, facility.name)}
            
            <div class="facility-info card">
              <h3>시설 정보</h3>
              <div class="info-grid">
                <div class="info-item">
                  <span class="label">주소</span>
                  <span class="value">${facility.location.address}</span>
                </div>
                <div class="info-item">
                  <span class="label">수용인원</span>
                  <span class="value">최대 ${facility.capacity}명</span>
                </div>
                <div class="info-item">
                  <span class="label">운영시간</span>
                  <span class="value">
                    평일: ${facility.operatingHours.weekday}<br>
                    주말: ${facility.operatingHours.weekend}
                  </span>
                </div>
                <div class="info-item">
                  <span class="label">연락처</span>
                  <span class="value">${facility.contact.phone}</span>
                </div>
              </div>
            </div>

            <div class="facilities-list card">
              <h3>이용 가능한 시설</h3>
              <div class="facilities-tags">
                ${facility.facilities.map(f => `<span class="tag">${f}</span>`).join('')}
              </div>
            </div>

            <div class="amenities card">
              <h3>편의시설</h3>
              <div class="amenities-tags">
                ${facility.amenities.map(a => `<span class="tag">${a}</span>`).join('')}
              </div>
            </div>

            <div class="description card">
              <h3>시설 소개</h3>
              <p>${facility.description}</p>
            </div>

            ${this.renderReviewsSection(facility)}
          </div>

          <div class="sidebar">
            <div class="contact-info card">
              <h3>문의하기</h3>
              <div class="info-grid">
                <div class="info-item">
                  <span class="label">전화</span>
                  <span class="value">${facility.contact.phone}</span>
                </div>
                <div class="info-item">
                  <span class="label">운영시간</span>
                  <span class="value">
                    평일: ${facility.operatingHours.weekday}<br>
                    주말: ${facility.operatingHours.weekend}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // 이벤트 설정
    this.setupImageGallery();
  }
}

export default DetailManager;
