**BhupendraSapkota-FunCircle**

**The System Overview**

Imagine building a real-time, location-based social platform where people can discover fun activities happening around them instantly. Think of it like a live map that shows parties, concerts, meetups, and spontaneous gatherings happening nearby right now—a dynamic pulse of what's alive in your city at this very moment.

**The Four User Types:**

**👤 Regular Users**

Everyday people using the app to discover and share experiences. They open the app, see their location on a map, and instantly discover what's happening around them within a 5km radius. If someone spots a cool street performance, food festival, or spontaneous gathering, they can create a "moment" post by taking a photo or video and pinning it to that exact location on the map. Other users nearby will see this post appear as a circle marker on their map. They can tap it to view the content, mark themselves as "interested," or mark "attending" if they want to join. Once they physically go to that location, they can "check-in" to prove they're actually there (the system verifies they're within 100 meters of the post using geospatial validation). Every post has its own built-in real-time chat room, so people at the location can talk, coordinate meetups, or share the experience. Posts automatically disappear after a few hours to keep the map fresh and relevant, ensuring only current, live activities are shown.

**👔 Managers**

Business owners, event organizers, and venue operators who represent commercial entities. They can do everything regular users can do, but with powerful business tools: they can create official "event" posts instead of just moments. These event posts are structured with start times, end times, event categories (concerts, festivals, sports, nightlife, food, meetups), and capacity limits. The game-changer is ticketing—managers can enable ticket sales directly on their events, set prices in NPR (Nepali Rupees), integrate with payment platforms like Khalti or Stripe, and sell tickets through the app. Each ticket gets a unique QR code and ticket number for verification. Managers can assign staff members to their events to help with operations. They can see analytics: how many people are interested, who's attending, ticket sales data, revenue tracking, and they can communicate with attendees through the event's dedicated chat room. It's perfect for restaurants announcing happy hour specials, clubs promoting DJ nights, cultural festivals selling entry passes, or organizers running paid workshops and seminars.

**🎫 Staff**

Operational assistants assigned by managers to help run events smoothly. Staff members are the boots on the ground—they have specialized permissions to scan and verify tickets using QR codes at event entrances, manually verify check-ins for attendees who need assistance, and moderate the chat rooms for events they're assigned to. When a staff member scans a ticket, the system records who scanned it and when, creating an audit trail. Staff can also help verify users' physical presence at events if the automatic geospatial check-in fails or needs manual approval. This role is crucial for large events where managers need help managing crowds, verifying entry, and maintaining order. Staff members can only perform these actions for events they've been explicitly assigned to by the manager—they don't have platform-wide powers like admins.

**⚡ Admins**

Platform administrators and guardians of the ecosystem. They don't create content themselves; instead, they oversee the entire platform to keep the community safe, healthy, and functional. When users report inappropriate posts, spam, harassment, fake events, or policy violations, these reports flow into the admin's moderation dashboard. Admins review reported content, examine evidence (screenshots, descriptions, reporter history), and decide on actions: send warnings, delete offensive content, temporarily suspend accounts, or permanently ban repeat offenders. Admins have access to platform-wide analytics—user growth, geographic heat maps showing where activity is concentrated, trending event categories, payment transaction summaries, and suspicious activity patterns. They can access the activity logs that record every major action (registrations, post creations, ticket purchases, reports filed), providing a complete audit trail. Admins can override any decision, manage user roles (promote users to manager/staff, demote abusers), configure system settings, and ensure the platform runs smoothly at scale.

**How the Flow Works:**

When a user opens the app, their location is tracked in real-time and stored in the ActiveSession model with their Socket.IO connection for WebSocket communication. The system uses MongoDB's geospatial queries (2dsphere indexes) to find all active posts within their discovery radius and displays them as interactive circle markers on a map interface.

When someone creates a post, it's stored with exact GPS coordinates (longitude, latitude), and a ChatRoom is automatically created and linked to that post. The post has an expiresAt timestamp—after a few hours, MongoDB's TTL index automatically deletes it to keep the map fresh. Other users can interact with the post—each interaction (view, interested, attending) is stored in the separate PostInteraction collection for scalability (avoiding MongoDB's 16MB document limit from embedded arrays).

If someone buys a ticket from a manager's event, the payment is processed through Khalti or Stripe via their APIs. Upon successful payment, a Ticket document is created with a unique ticket number (format: TICKET-{timestamp}-{random}), encrypted QR code data, and transaction details. The user receives a Notification confirming the purchase, and the ticket appears in their profile. At the event entrance, staff scan the QR code, the system verifies authenticity and status, marks the ticket as "used," and records which staff member scanned it.

When users perform actions—create posts, check-in, send messages, buy tickets—the system logs everything in the ActivityLog collection for analytics and audit purposes. The log auto-expires after 90 days (TTL index) to manage storage costs. Notifications are intelligently sent for relevant events: "New post nearby!", "Event starts in 30 minutes!", "Your post expires in 1 hour!", "Someone checked into your event!". Push notifications are tracked (sent/not sent) to avoid duplicates.

All data automatically cleans itself up: expired posts get deleted by TTL, notifications older than 30 days vanish, activity logs keep only 90 days of history, and inactive WebSocket sessions disconnect after 5 minutes of no ping. Chat messages remain until the post expires, then the entire ChatRoom and all its messages are cascade-deleted.

**The Business Logic & Technical Excellence:**

The beauty of this system is that it creates a live, breathing map of what's happening around you RIGHT NOW. Regular users contribute spontaneous, authentic content and discover local experiences. Managers monetize their events and reach nearby customers with zero marketing cost. Staff help events run smoothly with operational tools. Admins maintain quality, safety, and trust.

The geospatial indexing (MongoDB 2dsphere) makes location queries lightning-fast—"show me all active posts within 3km" executes in milliseconds even with millions of posts, using $near or $geoWithin operators. The TTL indexes automatically clean up expired content, preventing database bloat and reducing storage costs. The denormalized data strategy (storing sender names in messages, metrics in posts) eliminates expensive JOIN operations on every read, optimizing for the read-heavy nature of social platforms.

Scalability is built-in: PostInteractions, ChatParticipants, and Messages are separate collections that can grow infinitely without hitting document size limits. The schema supports horizontal sharding by geographic region (shard key: location.coordinates) for global expansion. Compound indexes match real-world query patterns: status + expiresAt + location.coordinates for the core "find nearby active posts" query.

Real-time features leverage WebSocket connections tracked in ActiveSessions. When someone sends a chat message, Socket.IO broadcasts it instantly to all connected participants. When a new post appears nearby, users get live map updates. The system is optimized for the real world where people are mobile, spontaneous, and want instant answers to "What's happening near me right now?"

Security & Moderation are first-class citizens: role-based access control (RBAC) with helper functions, report system with priority queuing, activity logging for forensics, and automated cleanup to comply with data retention policies.
