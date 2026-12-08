import React from 'react';
import { IconShield, IconTruck } from '../common/Icons';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-inner">
          <div className="footer-brand-col">
            <div className="brand">
              <div className="brand-mark" aria-hidden="true">C</div>
              <div className="brand-text">
                <span className="brand-name">Cartly</span>
                <span className="brand-tagline">Small Business Market</span>
              </div>
            </div>
            <p>
              A thoughtfully engineered retail platform connecting discerning customers with quality everyday goods.
              Built on Spring Boot microservices with Kafka-powered order orchestration.
            </p>
          </div>

          <div className="footer-col">
            <h4>Customer Care</h4>
            <ul>
              <li><a href="#catalog">Browse Catalog</a></li>
              <li><a href="#shipping">Cash on Delivery</a></li>
              <li><a href="#support">Store Policy & Returns</a></li>
              <li><a href="#security">Secure Transactions</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Architecture</h4>
            <ul>
              <li><span>Catalog & Inventory Services</span></li>
              <li><span>Cart & User Services</span></li>
              <li><span>Order & Payment Services</span></li>
              <li><span>Notification Service (Kafka)</span></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Cartly Commerce. All rights reserved.</p>
          <div className="footer-badges">
            <span className="footer-badge">
              <IconTruck size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
              Free Delivery
            </span>
            <span className="footer-badge">
              <IconShield size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
              Cash on Delivery (COD)
            </span>
            <span className="footer-badge">100% Genuine</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
