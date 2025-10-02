# EBMC Prescription & Medication Notification System

A dual-interface healthcare management system designed for Android mobile users and web-based administration, with comprehensive offline capabilities for areas with unstable internet connectivity.

## 🏗️ **System Architecture**

### **Dual Interface Design**
```
📱 Android App (PWA) → Patients, Doctors, Staff
    ↓
🔄 Hybrid Offline/Online Sync
    ↓
💻 Web Admin Interface → Administrators
    ↓
🗄️ Backend Server → Data synchronization
```

### **Key Features**
- **Android-Optimized PWA**: Installable app for mobile healthcare workers
- **Offline-First**: Works completely without internet
- **Web Admin Portal**: Full administrative control via browser
- **Cross-Device Sync**: Real-time synchronization when online
- **Push Notifications**: Local and server-based alerts

## 📱 **Android App Features (system.ebmc.html)**

### **Offline Capabilities**
- ✅ **Complete offline functionality** - No internet required
- ✅ **Local data storage** - IndexedDB for prescriptions and users
- ✅ **Background sync** - Automatic data upload when online
- ✅ **Local notifications** - Medication reminders without server
- ✅ **PWA installation** - Add to Android home screen

### **Online Enhancements**
- ✅ **Real-time sync** - Cross-device notifications
- ✅ **Server backup** - Data safety and multi-user access
- ✅ **Push notifications** - Advanced alerting system

## 💻 **Web Admin Interface (admin.ebmc.html)**

### **Administrative Features**
- ✅ **User management** - Add, edit, delete users (works offline)
- ✅ **System monitoring** - Real-time dashboard
- ✅ **Prescription oversight** - View all prescriptions
- ✅ **Data analytics** - Reports and statistics
- ✅ **Broadcast notifications** - System-wide alerts
- ✅ **Offline data access** - View stored data without internet
- ✅ **Local data storage** - IndexedDB for offline admin operations

## 🔄 **Hybrid Offline/Online Operation**

### **Offline Mode (Primary)**
```
User Action → Local Storage → Background Queue → Sync When Online
```

### **Online Mode (Enhanced)**
```
User Action → Server API → Real-time Sync → Cross-Device Updates
```

### **Smart Fallback**
- **Always tries online first**
- **Automatically falls back to offline** if connection fails
- **Queues actions** for later synchronization
- **Merges data** intelligently when reconnecting

## 🚀 **Quick Start Guide**

### **For Android Users**
1. **Open Chrome on Android**
2. **Go to**: `http://[server-ip]:8080/system.ebmc.html`
3. **Tap "Add to Home Screen"**
4. **Use like a native app** - works offline!

### **For Administrators**
1. **Open any web browser**
2. **Go to**: `http://[server-ip]:8080/admin.ebmc.html`
3. **Login with admin credentials**

### **Backend Setup**
```bash
cd backend
npm install
npm start
```

### **Frontend Hosting**
```bash
python -m http.server 8080
```

## 📋 **Default Credentials**

| Role | Username | Password | Interface |
|------|----------|----------|-----------|
| **Admin** | `admin` | `admin` | Web |
| **Doctor** | `drjose` | `123` | Android |
| **Patient** | `juan` | `123` | Android |
| **Staff** | `staff1` | `123` | Android |

## 🔧 **Technical Implementation**

### **Frontend Technologies**
- **PWA Framework**: Service Worker + Web App Manifest
- **Storage**: IndexedDB for offline data
- **Sync**: Background Sync API
- **UI**: Responsive design optimized for Android

### **Backend Technologies**
- **Server**: Node.js + Express
- **Database**: MongoDB with Mongoose
- **Real-time**: Socket.io for WebSocket communication
- **Notifications**: Web Push API with Firebase

### **Offline Architecture**
```javascript
// IndexedDB Schema
const dbSchema = {
  users: 'username',
  prescriptions: '_id',
  notifications: 'timestamp',
  syncQueue: 'id(auto)'
};
```

## 📊 **System Capabilities Matrix**

| Feature | Offline Mode | Online Sync | Android App | Web Admin |
|---------|-------------|-------------|-------------|-----------|
| **User Registration** | ✅ Local | ✅ Server | ✅ | ✅ |
| **Prescription Creation** | ✅ Local | ✅ Sync | ✅ | ❌ |
| **Dose Logging** | ✅ Local | ✅ Sync | ✅ | ❌ |
| **Notifications** | ✅ Local | ✅ Push | ✅ | ✅ |
| **User Management** | ✅ Local | ✅ Server | ❌ | ✅ |
| **Data Viewing** | ✅ Local | ✅ Server | ✅ | ✅ |
| **Reports & Analytics** | ⚠️ Limited | ✅ Server | ❌ | ✅ |
| **Real-time Updates** | ❌ | ✅ WebSocket | ⚠️ Limited | ✅ |

## 🎯 **Perfect for EBMC Requirements**

### **✅ Meets All Objectives**
- **Android-focused mobile app** for healthcare workers
- **Offline operation** for rural/unstable internet areas
- **Web admin interface** for hospital management
- **Prescription management** with verification workflow
- **Medication adherence** tracking and reminders
- **Cross-device notifications** when connectivity allows

### **🏥 Healthcare Optimized**
- **No internet dependency** for critical functions
- **Data security** with local storage
- **Easy deployment** in medical facilities
- **User-friendly** for non-technical healthcare staff

## 🔒 **Security & Compliance**

- **Local Data Encryption**: Sensitive data stored securely on device
- **Server Authentication**: JWT-based secure API access
- **Audit Trails**: Complete activity logging
- **Data Backup**: Automatic synchronization to secure server

## 📞 **Support & Maintenance**

- **Self-contained**: No external dependencies for basic operation
- **Easy updates**: PWA automatic updates when online
- **Backup systems**: Multiple data redundancy layers
- **Offline documentation**: Built-in help system

---

**This system provides the perfect balance of modern mobile healthcare technology with the practical realities of rural medical practice in the Philippines.** 🏥📱💻