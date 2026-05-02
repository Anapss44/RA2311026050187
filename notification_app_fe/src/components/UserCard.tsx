/**
 * UserCard Component
 * 
 * Displays a single user's information in a glassmorphism card.
 * Used in the Dashboard page to render the user directory.
 * 
 * LOGGING: Logs user card interactions (click events).
 */

import React from "react";
import { Log } from "../services/logService";
import type { PublicUser } from "../types";

interface UserCardProps {
  user: PublicUser;
}

const UserCard: React.FC<UserCardProps> = ({ user }) => {
  // Extract initials for the avatar
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleCardClick = () => {
    // Log user interaction — clicking a card to view details
    Log(
      "frontend",
      "info",
      "component",
      `UserCard clicked — viewing details for user: ${user.name} (ID: ${user.id})`
    );
  };

  return (
    <div
      className="card user-card stagger-in"
      id={`user-card-${user.id}`}
      onClick={handleCardClick}
    >
      <div className="user-card__header">
        <div className="user-card__avatar">{initials}</div>
        <div>
          <div className="user-card__name">{user.name}</div>
          <div className="user-card__username">@{user.username}</div>
        </div>
      </div>
      <div className="user-card__details">
        <div className="user-card__detail">
          <span className="user-card__detail-icon">📧</span>
          <span className="user-card__detail-value">{user.email}</span>
        </div>
        <div className="user-card__detail">
          <span className="user-card__detail-icon">📞</span>
          <span className="user-card__detail-value">{user.phone}</span>
        </div>
        <div className="user-card__detail">
          <span className="user-card__detail-icon">🌐</span>
          <span className="user-card__detail-value">{user.website}</span>
        </div>
        <div className="user-card__detail">
          <span className="user-card__detail-icon">🏢</span>
          <span className="user-card__detail-value">{user.company.name}</span>
        </div>
        <div className="user-card__detail">
          <span className="user-card__detail-icon">📍</span>
          <span className="user-card__detail-value">
            {user.address.city}
          </span>
        </div>
      </div>
    </div>
  );
};

export default UserCard;
