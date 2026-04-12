

# Antigravity Ralf Loop Configuration
workflow_name: "User Registration Email Automation"
trigger: "webhook"
version: "1.0"

nodes:
  # Node 1: Webhook Trigger
  - id: "webhook_trigger"
    type: "webhook"
    name: "User Registration Webhook"
    config:
      method: "POST"
      path: "/webhooks/user-registered"
      authentication: "api_key"
    output:
      - user_email
      - username
      - user_id
      - registration_date

  # Node 2: Data Validation
  - id: "validate_data"
    type: "function"
    name: "Validate User Data"
    depends_on: ["webhook_trigger"]
    code: |
      function validate(data) {
        if (!data.user_email || !data.username) {
          throw new Error("Missing required fields");
        }
        
        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.user_email)) {
          throw new Error("Invalid email format");
        }
        
        return {
          isValid: true,
          email: data.user_email.toLowerCase(),
          username: data.username,
          user_id: data.user_id,
          timestamp: new Date().toISOString()
        };
      }

  # Node 3: AI Processing (Optional - Personalization)
  - id: "ai_personalize"
    type: "ai_agent"
    name: "Personalize Welcome Message"
    depends_on: ["validate_data"]
    model: "gpt-4"
    prompt: |
      Generate a personalized, enthusiastic welcome message for a new esports platform user.
      Username: {{username}}
      Keep it under 100 words, gaming-themed, and exciting.
      Include emojis and make them feel valued.
    output_variable: "personalized_message"

  # Node 4: Email Template Builder
  - id: "build_email"
    type: "template"
    name: "Build Welcome Email"
    depends_on: ["ai_personalize"]
    template: "welcome_email"
    variables:
      to: "{{validate_data.email}}"
      username: "{{validate_data.username}}"
      user_id: "{{validate_data.user_id}}"
      personalized_msg: "{{ai_personalize.personalized_message}}"
      platform_name: "{{env.PLATFORM_NAME}}"
      website_url: "{{env.WEBSITE_URL}}"
      registration_date: "{{validate_data.timestamp}}"

  # Node 5: Send Email
  - id: "send_email"
    type: "email"
    name: "Send Welcome Email via Resend"
    depends_on: ["build_email"]
    provider: "resend"
    config:
      api_key: "{{env.RESEND_API_KEY}}"
      from: "noreply@{{env.DOMAIN}}"
      to: "{{build_email.to}}"
      subject: "🎮 Welcome to {{env.PLATFORM_NAME}} - You're All Set!"
      html: "{{build_email.rendered_html}}"
      
  # Node 6: Log to Database
  - id: "log_notification"
    type: "database"
    name: "Log Email Notification"
    depends_on: ["send_email"]
    connection: "supabase"
    operation: "insert"
    table: "notification_logs"
    data:
      user_id: "{{validate_data.user_id}}"
      type: "welcome_email"
      status: "{{send_email.status}}"
      sent_at: "{{validate_data.timestamp}}"
      email_id: "{{send_email.message_id}}"

  # Node 7: Error Handler
  - id: "error_handler"
    type: "error_handler"
    name: "Handle Errors"
    trigger_on: "any_error"
    actions:
      - type: "log"
        message: "Email failed: {{error.message}}"
      - type: "database"
        operation: "insert"
        table: "notification_logs"
        data:
          user_id: "{{validate_data.user_id}}"
          type: "welcome_email"
          status: "failed"
          error_message: "{{error.message}}"
          