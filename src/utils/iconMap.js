import {
  FaUserTie,
  FaLayerGroup,
  FaUsers,
  FaAward,
  FaFistRaised,
  FaBrain,
  FaCompass,
  FaShieldAlt,
  FaGraduationCap,
  FaTrophy,
  FaHandshake,
  FaMedal,
  FaFire,
  FaHeartbeat,
} from 'react-icons/fa';

export const ICON_MAP = {
  FaUserTie,
  FaLayerGroup,
  FaUsers,
  FaAward,
  FaFistRaised,
  FaBrain,
  FaCompass,
  FaShieldAlt,
  FaGraduationCap,
  FaTrophy,
  FaHandshake,
  FaMedal,
  FaFire,
  FaHeartbeat,
};

export const ICON_OPTIONS = Object.keys(ICON_MAP);

export function getIconComponent(iconName, fallback = FaAward) {
  return ICON_MAP[iconName] || fallback;
}
