import Link from 'next/link';
import { configuredContact } from '../data/site';
import Logo from './Logo';

export default function Footer() {
  const contact = configuredContact();

  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <Logo light />
          <p>
            Box Studio plans custom boxes around a product: the structure, the board, and the way the box is opened.
          </p>
        </div>
        <div>
          <h2>Shop By Industry</h2>
          <ul>
            <li>
              <Link href="/industries">All Industries</Link>
            </li>
            <li>
              <Link href="/custom-cosmetics-and-skincare-packaging-boxes">Cosmetics & Skincare</Link>
            </li>
            <li>
              <Link href="/custom-makeup-and-color-cosmetics-packaging-boxes">Makeup & Color Cosmetics</Link>
            </li>
            <li>
              <Link href="/custom-hair-care-packaging-boxes">Hair Care</Link>
            </li>
            <li>
              <Link href="/custom-fragrance-and-essential-oils-packaging-boxes">Perfume & Fragrance</Link>
            </li>
            <li>
              <Link href="/custom-bakery-and-desserts-packaging-boxes">Bakery & Desserts</Link>
            </li>
            <li>
              <Link href="/custom-pharmaceutical-and-healthcare-packaging-boxes">Healthcare</Link>
            </li>
            <li>
              <Link href="/custom-jewelry-watches-and-accessories-packaging-boxes">Jewelry</Link>
            </li>
          </ul>
        </div>
        <div>
          <h2>Explore & Services</h2>
          <ul>
            <li>
              <Link href="/box-by-style">Shop By Style</Link>
            </li>
            <li>
              <Link href="/shop-by-material">Shop By Material</Link>
            </li>
            <li>
              <Link href="/others">Others</Link>
            </li>
            <li>
              <Link href="/about">About Box Studio</Link>
            </li>
            <li>
              <Link href="/updates">Blog</Link>
            </li>
            <li>
              <Link href="/quote">Request a Quote</Link>
            </li>
          </ul>
        </div>
        {contact.email || contact.phone || contact.address ? (
          <div>
            <h2>Customer Service</h2>
            <ul>
              {contact.email ? (
                <li>
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </li>
              ) : null}
              {contact.phone ? (
                <li>
                  <a href={`tel:${contact.phone.replace(/\s+/g, '')}`}>{contact.phone}</a>
                </li>
              ) : null}
              {contact.address ? <li>{contact.address}</li> : null}
            </ul>
          </div>
        ) : null}
      </div>
    </footer>
  );
}
