# StockPulse | Production Inventory Management System

StockPulse is a complete, minimal, production-ready full-stack Inventory Management System built to orchestrate corporate supply chains, warehouse stock tracking, and supplier pipelines.

## Backend Architecture

- **High-Performance Express Server**: Light and structured API built on top of Node.js routing.
- **Simulated Delays**: Integrated 300ms network delay middleware to mock real-world network requests and test frontend states.
- **Zero-Dependency Database**: Local, pre-populated, in-memory database arrays to guarantee immediate setup without external database configurations.
- **Unified Payloads**: Structured, standardized JSON payloads (`{ success, data, message }`) across all responses.
- **Robust Error Handling**: Centralized error interceptor mapping exceptions and duplicate keys to accurate HTTP status codes.

## Backend Technology Stack

- **Node.js & Express**: Scalable application runtime and clean RESTful API routing.
- **CORS Middleware**: Secure Cross-Origin Resource Sharing enabled for frontend client integration.
- **Nodemon**: Integrated live-reloading process manager for fast backend development.
- **Custom Validations**: Deep validation checks on SKU codes, prices, categories, and supplier references.
