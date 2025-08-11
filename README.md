# Echo Discord Bot

A feature-rich Discord bot with multiple fun commands and slash command support.

## 🌟 Features

### 💬 **Communication Commands**
- **`/echo`** - Echo back any message (with optional private mode)
- **`/reverse`** - Reverse any text
- **`/quote`** - Get random inspirational quotes

### 🎲 **Fun & Utility Commands**
- **`/random`** - Generate random numbers with custom range
- **`/ping`** - Check bot latency and API response time
- **`/serverinfo`** - Get detailed server information with embed
- **`/poll`** - Create yes/no polls with reaction voting

### 🛡️ **Moderation Commands** (Requires Permissions)
- **`/purge`** - Delete 1-100 messages at once (Manage Messages required)
- **`/nuke`** - Delete ALL messages by recreating the channel (Manage Channels required)

### ✨ **Custom Status System**
- **`/setstatus`** - Set a custom status that appears with every message you send
- **`/mystatus`** - View your current custom status
- **Auto-display** - Your status automatically appears when you send messages

### 🔧 **Technical Features**
- Built with Discord.js v14
- Slash command support
- Permission-based moderation
- Error handling and logging
- **Free hosting options available!**

## Setup Instructions

### 1. Create a Discord Application

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and give it a name (e.g., "Echo Bot")
3. Go to the "Bot" section in the left sidebar
4. Click "Add Bot"
5. Copy the bot token (keep this secret!)

### 2. Get Your Client ID

1. In the Discord Developer Portal, go to "General Information"
2. Copy the "Application ID" (this is your CLIENT_ID)

### 3. Configure the Bot

1. Open the `.env` file
2. Replace `your_bot_token_here` with your actual bot token
3. Replace `your_client_id_here` with your actual client ID

### 4. Install Dependencies

```bash
npm install
```

### 5. Invite the Bot to Your Server

1. In the Discord Developer Portal, go to "OAuth2" > "URL Generator"
2. Select scopes: `bot` and `applications.commands`
3. Select bot permissions: `Send Messages`, `Use Slash Commands`, `Manage Messages`, `Manage Channels`, `Read Message History`
4. Copy the generated URL and open it in your browser
5. Select your server and authorize the bot

### 6. Run the Bot

```bash
npm start
```

## Usage

Once the bot is running and invited to your server, you can use these commands:

### 🔊 **Echo & Text Commands**
```
/echo message:Hello World!
→ 🔊 Echo: Hello World!

/echo message:Secret private:true
→ 🔊 Echo: Secret (only you can see this)

/reverse text:Hello
→ 🔄 Reversed: olleH
```

### 🎲 **Fun Commands**
```
/random min:1 max:10
→ 🎲 Random Number: 7 (between 1 and 10)

/quote
→ 💭 Daily Inspiration: "Success is not final, failure is not fatal..."

/poll question:Should we have pizza for lunch?
→ 📊 Poll: Should we have pizza for lunch?
   React with ✅ for Yes or ❌ for No!
```

### �️ **Moderation Commands** (Requires Permissions)
```
/purge amount:50
→ 🗑️ Successfully deleted 50 messages!

/nuke
→ 💥 Recreates the entire channel, deleting ALL message history
```

### ✨ **Custom Status System**
```
/setstatus status:🎮 Currently gaming!
→ ✅ Your custom status has been set to: 🎮 Currently gaming!

Then when you send ANY message:
You: Hey everyone!
Bot: 💬 YourName's Status: 🎮 Currently gaming!

/mystatus
→ � Your current status: 🎮 Currently gaming!

/setstatus
→ ✅ Your custom status has been removed!
```

### 📊 **Utility Commands**
```
/ping
→ 🏓 Pong! Latency: 45ms | API Latency: 32ms

/serverinfo
→ [Rich embed with server details]
```

## 🆓 Free Hosting

Your bot can run 24/7 for **completely free**! Check out `HOSTING.md` for detailed guides on:

- **Railway** (Recommended) - $5 monthly credit, usually covers 24/7 hosting
- **Render** - Free tier with some limitations
- **Your own computer** - Completely free but requires always-on PC

**Quick Railway Setup:**
1. Sign up at [railway.app](https://railway.app)
2. Deploy from your GitHub repository
3. Add environment variables (DISCORD_TOKEN, CLIENT_ID)
4. Your bot is live 24/7!

## 🚀 Future Feature Ideas

Want to add more features? Here are some ideas:
- **Weather command** - Get weather for any city
- **Jokes command** - Random jokes API
- **Reminder system** - Set reminders for users
- **Welcome messages** - Greet new server members
- **Moderation tools** - Kick, ban, mute commands
- **Music player** - Play music in voice channels
- **Custom server settings** - Per-server configurations
- **Database integration** - Store user data/preferences

## Troubleshooting

- Make sure your bot token and client ID are correct in the `.env` file
- Ensure the bot has the necessary permissions in your Discord server
- Check the console for any error messages
- Make sure Node.js is installed on your system

## Security Note

Never share your bot token! Keep the `.env` file private and don't commit it to version control.
