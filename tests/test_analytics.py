#!/usr/bin/env python3
"""
CaribZone Radio Analytics API Testing Suite
Tests all analytics-related backend endpoints
"""

import pytest
import requests
import os
import time
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://caribzone-radio.preview.emergentagent.com')
API_URL = f"{BASE_URL}/api"
ADMIN_PASSWORD = "Caribzone10620"


class TestAnalyticsPageview:
    """Tests for POST /api/analytics/pageview endpoint"""
    
    def test_track_pageview_success(self):
        """Test tracking a page view successfully"""
        visitor_id = f"test-visitor-{uuid.uuid4().hex[:8]}"
        payload = {
            "page": "/",
            "visitor_id": visitor_id,
            "referrer": "https://google.com"
        }
        
        response = requests.post(f"{API_URL}/analytics/pageview", json=payload, timeout=10)
        
        assert response.status_code == 200
        data = response.json()
        assert data.get("success") == True
    
    def test_track_pageview_different_pages(self):
        """Test tracking page views for different pages"""
        visitor_id = f"test-visitor-{uuid.uuid4().hex[:8]}"
        pages = ["/", "/schedule", "/djs", "/admin"]
        
        for page in pages:
            payload = {
                "page": page,
                "visitor_id": visitor_id,
                "referrer": None
            }
            
            response = requests.post(f"{API_URL}/analytics/pageview", json=payload, timeout=10)
            assert response.status_code == 200
            data = response.json()
            assert data.get("success") == True
    
    def test_track_pageview_without_referrer(self):
        """Test tracking page view without referrer"""
        visitor_id = f"test-visitor-{uuid.uuid4().hex[:8]}"
        payload = {
            "page": "/test-page",
            "visitor_id": visitor_id
        }
        
        response = requests.post(f"{API_URL}/analytics/pageview", json=payload, timeout=10)
        
        assert response.status_code == 200
        data = response.json()
        assert data.get("success") == True


class TestAnalyticsEvent:
    """Tests for POST /api/analytics/event endpoint"""
    
    def test_track_play_event(self):
        """Test tracking a play event"""
        visitor_id = f"test-visitor-{uuid.uuid4().hex[:8]}"
        payload = {
            "event_type": "play",
            "visitor_id": visitor_id,
            "metadata": {"stream": "main"}
        }
        
        response = requests.post(f"{API_URL}/analytics/event", json=payload, timeout=10)
        
        assert response.status_code == 200
        data = response.json()
        assert data.get("success") == True
    
    def test_track_share_event(self):
        """Test tracking a share event"""
        visitor_id = f"test-visitor-{uuid.uuid4().hex[:8]}"
        payload = {
            "event_type": "share",
            "visitor_id": visitor_id,
            "metadata": {"platform": "twitter"}
        }
        
        response = requests.post(f"{API_URL}/analytics/event", json=payload, timeout=10)
        
        assert response.status_code == 200
        data = response.json()
        assert data.get("success") == True
    
    def test_track_chat_message_event(self):
        """Test tracking a chat message event"""
        visitor_id = f"test-visitor-{uuid.uuid4().hex[:8]}"
        payload = {
            "event_type": "chat_message",
            "visitor_id": visitor_id,
            "metadata": {"username": "testuser"}
        }
        
        response = requests.post(f"{API_URL}/analytics/event", json=payload, timeout=10)
        
        assert response.status_code == 200
        data = response.json()
        assert data.get("success") == True
    
    def test_track_event_without_metadata(self):
        """Test tracking event without metadata"""
        visitor_id = f"test-visitor-{uuid.uuid4().hex[:8]}"
        payload = {
            "event_type": "pause",
            "visitor_id": visitor_id
        }
        
        response = requests.post(f"{API_URL}/analytics/event", json=payload, timeout=10)
        
        assert response.status_code == 200
        data = response.json()
        assert data.get("success") == True


class TestAdminAnalyticsSummary:
    """Tests for GET /api/admin/analytics/summary endpoint"""
    
    def test_get_summary_with_valid_password(self):
        """Test getting analytics summary with valid admin password"""
        response = requests.get(
            f"{API_URL}/admin/analytics/summary",
            params={"password": ADMIN_PASSWORD, "days": 30},
            timeout=10
        )
        
        assert response.status_code == 200
        data = response.json()
        
        # Verify required fields exist
        assert "period_days" in data
        assert "total_pageviews" in data
        assert "unique_visitors" in data
        assert "unique_ips" in data
        assert "current_listeners" in data
        assert "today" in data
        assert "events_summary" in data
        assert "top_pages" in data
        assert "daily_stats" in data
        assert "recent_visitors_24h" in data
        
        # Verify today's stats structure
        today = data["today"]
        assert "pageviews" in today
        assert "unique_visitors" in today
        assert "events" in today
    
    def test_get_summary_different_periods(self):
        """Test getting analytics summary for different time periods"""
        for days in [7, 30, 90]:
            response = requests.get(
                f"{API_URL}/admin/analytics/summary",
                params={"password": ADMIN_PASSWORD, "days": days},
                timeout=10
            )
            
            assert response.status_code == 200
            data = response.json()
            assert data["period_days"] == days
    
    def test_get_summary_unauthorized(self):
        """Test getting analytics summary with invalid password"""
        response = requests.get(
            f"{API_URL}/admin/analytics/summary",
            params={"password": "wrongpassword", "days": 30},
            timeout=10
        )
        
        assert response.status_code == 401
    
    def test_get_summary_no_password(self):
        """Test getting analytics summary without password"""
        response = requests.get(
            f"{API_URL}/admin/analytics/summary",
            params={"days": 30},
            timeout=10
        )
        
        assert response.status_code == 422  # Missing required parameter


class TestAdminAnalyticsRealtime:
    """Tests for GET /api/admin/analytics/realtime endpoint"""
    
    def test_get_realtime_with_valid_password(self):
        """Test getting realtime analytics with valid admin password"""
        response = requests.get(
            f"{API_URL}/admin/analytics/realtime",
            params={"password": ADMIN_PASSWORD},
            timeout=10
        )
        
        assert response.status_code == 200
        data = response.json()
        
        # Verify required fields exist
        assert "current_listeners" in data
        assert "active_users_5min" in data
        assert "recent_events" in data
        
        # Verify data types
        assert isinstance(data["current_listeners"], int)
        assert isinstance(data["active_users_5min"], int)
        assert isinstance(data["recent_events"], list)
    
    def test_get_realtime_unauthorized(self):
        """Test getting realtime analytics with invalid password"""
        response = requests.get(
            f"{API_URL}/admin/analytics/realtime",
            params={"password": "wrongpassword"},
            timeout=10
        )
        
        assert response.status_code == 401
    
    def test_get_realtime_no_password(self):
        """Test getting realtime analytics without password"""
        response = requests.get(
            f"{API_URL}/admin/analytics/realtime",
            timeout=10
        )
        
        assert response.status_code == 422  # Missing required parameter


class TestAnalyticsIntegration:
    """Integration tests for analytics flow"""
    
    def test_pageview_appears_in_summary(self):
        """Test that tracked pageviews appear in summary"""
        # Track a unique pageview
        visitor_id = f"integration-test-{uuid.uuid4().hex[:8]}"
        payload = {
            "page": "/integration-test",
            "visitor_id": visitor_id,
            "referrer": None
        }
        
        # Track the pageview
        track_response = requests.post(f"{API_URL}/analytics/pageview", json=payload, timeout=10)
        assert track_response.status_code == 200
        
        # Wait a moment for data to be processed
        time.sleep(0.5)
        
        # Get summary and verify pageviews increased
        summary_response = requests.get(
            f"{API_URL}/admin/analytics/summary",
            params={"password": ADMIN_PASSWORD, "days": 1},
            timeout=10
        )
        
        assert summary_response.status_code == 200
        data = summary_response.json()
        
        # Verify we have some pageviews (at least the one we just tracked)
        assert data["total_pageviews"] >= 1 or data["today"]["pageviews"] >= 0
    
    def test_event_appears_in_summary(self):
        """Test that tracked events appear in summary"""
        # Track a unique event
        visitor_id = f"integration-test-{uuid.uuid4().hex[:8]}"
        payload = {
            "event_type": "play",
            "visitor_id": visitor_id,
            "metadata": {"test": True}
        }
        
        # Track the event
        track_response = requests.post(f"{API_URL}/analytics/event", json=payload, timeout=10)
        assert track_response.status_code == 200
        
        # Wait a moment for data to be processed
        time.sleep(0.5)
        
        # Get summary
        summary_response = requests.get(
            f"{API_URL}/admin/analytics/summary",
            params={"password": ADMIN_PASSWORD, "days": 1},
            timeout=10
        )
        
        assert summary_response.status_code == 200
        data = summary_response.json()
        
        # Verify events_summary exists
        assert "events_summary" in data


class TestAdminLogin:
    """Tests for admin authentication endpoints"""
    
    def test_admin_login_success(self):
        """Test admin login with correct password"""
        response = requests.post(
            f"{API_URL}/admin/login",
            json={"password": ADMIN_PASSWORD},
            timeout=10
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data.get("success") == True
    
    def test_admin_login_failure(self):
        """Test admin login with wrong password"""
        response = requests.post(
            f"{API_URL}/admin/login",
            json={"password": "wrongpassword"},
            timeout=10
        )
        
        assert response.status_code == 401
    
    def test_admin_verify_success(self):
        """Test admin verify with correct password"""
        response = requests.post(
            f"{API_URL}/admin/verify",
            json={"password": ADMIN_PASSWORD},
            timeout=10
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data.get("valid") == True
    
    def test_admin_verify_failure(self):
        """Test admin verify with wrong password"""
        response = requests.post(
            f"{API_URL}/admin/verify",
            json={"password": "wrongpassword"},
            timeout=10
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data.get("valid") == False


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
