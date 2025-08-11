const { Client, GatewayIntentBits, SlashCommandBuilder, REST, Routes, PermissionFlagsBits } = require('discord.js');
require('dotenv').config();

// Store custom statuses for each server
const serverStatuses = new Map();

// Create a new client instance
const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ] 
});

// Define slash commands
const commands = [
    // Echo command
    new SlashCommandBuilder()
        .setName('echo')
        .setDescription('Echoes back your message')
        .addStringOption(option =>
            option.setName('message')
                .setDescription('The message to echo back')
                .setRequired(true)
        )
        .addBooleanOption(option =>
            option.setName('private')
                .setDescription('Make the echo private (only you can see it)')
                .setRequired(false)
        ),

    // Reverse text command
    new SlashCommandBuilder()
        .setName('reverse')
        .setDescription('Reverses your text')
        .addStringOption(option =>
            option.setName('text')
                .setDescription('Text to reverse')
                .setRequired(true)
        ),

    // Random number command
    new SlashCommandBuilder()
        .setName('random')
        .setDescription('Generate a random number')
        .addIntegerOption(option =>
            option.setName('min')
                .setDescription('Minimum number (default: 1)')
                .setRequired(false)
        )
        .addIntegerOption(option =>
            option.setName('max')
                .setDescription('Maximum number (default: 100)')
                .setRequired(false)
        ),

    // Ping command
    new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Check bot latency'),

    // Server info command
    new SlashCommandBuilder()
        .setName('serverinfo')
        .setDescription('Get information about this server'),

    // Quote command
    new SlashCommandBuilder()
        .setName('quote')
        .setDescription('Get a random inspirational quote'),

    // Poll command
    new SlashCommandBuilder()
        .setName('poll')
        .setDescription('Create a simple yes/no poll')
        .addStringOption(option =>
            option.setName('question')
                .setDescription('The poll question')
                .setRequired(true)
        ),

    // Purge command (moderation)
    new SlashCommandBuilder()
        .setName('purge')
        .setDescription('Delete multiple messages at once')
        .addIntegerOption(option =>
            option.setName('amount')
                .setDescription('Number of messages to delete (1-100)')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(100)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    // Nuke command (delete all messages)
    new SlashCommandBuilder()
        .setName('nuke')
        .setDescription('⚠️ Delete ALL messages in this channel (creates new channel)')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    // Custom status command
    new SlashCommandBuilder()
        .setName('setstatus')
        .setDescription('Set a custom status that appears with every message')
        .addStringOption(option =>
            option.setName('status')
                .setDescription('Your custom status message (leave empty to remove)')
                .setRequired(false)
        ),

    // View current status
    new SlashCommandBuilder()
        .setName('mystatus')
        .setDescription('View your current custom status')
];

// Register slash commands
async function registerCommands() {
    if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID) {
        console.error('❌ Missing DISCORD_TOKEN or CLIENT_ID in .env file!');
        process.exit(1);
    }

    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
    
    try {
        console.log('🔄 Started refreshing application (/) commands...');
        
        await rest.put(
            Routes.applicationCommands(process.env.CLIENT_ID),
            { body: commands.map(command => command.toJSON()) }
        );
        
        console.log('✅ Successfully reloaded application (/) commands.');
    } catch (error) {
        console.error('❌ Error registering commands:', error);
        if (error.code === 50001) {
            console.error('🔑 Invalid bot token! Check your DISCORD_TOKEN in .env file.');
        } else if (error.code === 10002) {
            console.error('🔍 Invalid CLIENT_ID! Check your CLIENT_ID in .env file.');
        }
    }
}

// When the client is ready, run this code
client.once('ready', async () => {
    console.log(`✅ Bot is online! Logged in as ${client.user.tag}`);
    console.log(`📊 Serving ${client.guilds.cache.size} servers`);
    await registerCommands();
});

// Handle slash command interactions
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const { commandName } = interaction;

    try {
        switch (commandName) {
            case 'echo': {
                const message = interaction.options.getString('message');
                const isPrivate = interaction.options.getBoolean('private') || false;
                
                await interaction.reply({
                    content: `🔊 **Echo:** ${message}`,
                    ephemeral: isPrivate
                });
                
                console.log(`Echoed message: "${message}" for user ${interaction.user.tag}`);
                break;
            }

            case 'reverse': {
                const text = interaction.options.getString('text');
                const reversed = text.split('').reverse().join('');
                
                await interaction.reply({
                    content: `🔄 **Reversed:** ${reversed}`,
                    ephemeral: false
                });
                break;
            }

            case 'random': {
                const min = interaction.options.getInteger('min') || 1;
                const max = interaction.options.getInteger('max') || 100;
                
                if (min >= max) {
                    await interaction.reply({
                        content: '❌ Minimum number must be less than maximum!',
                        ephemeral: true
                    });
                    return;
                }
                
                const randomNum = Math.floor(Math.random() * (max - min + 1)) + min;
                
                await interaction.reply({
                    content: `🎲 **Random Number:** ${randomNum} (between ${min} and ${max})`
                });
                break;
            }

            case 'ping': {
                const sent = await interaction.reply({
                    content: 'Pinging...',
                    fetchReply: true
                });
                
                const timeDiff = sent.createdTimestamp - interaction.createdTimestamp;
                
                await interaction.editReply({
                    content: `🏓 **Pong!**\n📡 Latency: ${timeDiff}ms\n💓 API Latency: ${Math.round(client.ws.ping)}ms`
                });
                break;
            }

            case 'serverinfo': {
                const guild = interaction.guild;
                if (!guild) {
                    await interaction.reply({
                        content: '❌ This command can only be used in a server!',
                        ephemeral: true
                    });
                    return;
                }

                const embed = {
                    color: 0x0099FF,
                    title: `📊 ${guild.name} Server Info`,
                    thumbnail: { url: guild.iconURL() || '' },
                    fields: [
                        { name: '👑 Owner', value: `<@${guild.ownerId}>`, inline: true },
                        { name: '👥 Members', value: guild.memberCount.toString(), inline: true },
                        { name: '📅 Created', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`, inline: false },
                        { name: '🆔 Server ID', value: guild.id, inline: true },
                        { name: '📍 Region', value: guild.preferredLocale || 'Unknown', inline: true }
                    ]
                };
                
                await interaction.reply({ embeds: [embed] });
                break;
            }

            case 'quote': {
                const quotes = [
                    "The only way to do great work is to love what you do. - Steve Jobs",
                    "Innovation distinguishes between a leader and a follower. - Steve Jobs",
                    "Life is what happens to you while you're busy making other plans. - John Lennon",
                    "The future belongs to those who believe in the beauty of their dreams. - Eleanor Roosevelt",
                    "It is during our darkest moments that we must focus to see the light. - Aristotle",
                    "Success is not final, failure is not fatal: it is the courage to continue that counts. - Winston Churchill",
                    "The only impossible journey is the one you never begin. - Tony Robbins",
                    "In the middle of difficulty lies opportunity. - Albert Einstein",
                    "Believe you can and you're halfway there. - Theodore Roosevelt",
                    "The best time to plant a tree was 20 years ago. The second best time is now. - Chinese Proverb"
                ];
                
                const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
                
                await interaction.reply({
                    content: `💭 **Daily Inspiration:**\n*${randomQuote}*`
                });
                break;
            }

            case 'poll': {
                const question = interaction.options.getString('question');
                
                const pollMessage = await interaction.reply({
                    content: `📊 **Poll:** ${question}\n\nReact with ✅ for Yes or ❌ for No!`,
                    fetchReply: true
                });
                
                await pollMessage.react('✅');
                await pollMessage.react('❌');
                break;
            }

            case 'purge': {
                const amount = interaction.options.getInteger('amount');
                
                // Check if user has permission
                if (!interaction.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
                    await interaction.reply({
                        content: '❌ You need "Manage Messages" permission to use this command!',
                        ephemeral: true
                    });
                    return;
                }

                // Check if bot has permission
                if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ManageMessages)) {
                    await interaction.reply({
                        content: '❌ I need "Manage Messages" permission to delete messages!',
                        ephemeral: true
                    });
                    return;
                }

                try {
                    // Defer reply for longer operations
                    await interaction.deferReply({ ephemeral: true });

                    // Fetch messages to delete
                    const messages = await interaction.channel.messages.fetch({ limit: amount });
                    
                    // Filter messages older than 14 days (Discord limitation)
                    const deletableMessages = messages.filter(msg => 
                        Date.now() - msg.createdTimestamp < 14 * 24 * 60 * 60 * 1000
                    );

                    if (deletableMessages.size === 0) {
                        await interaction.editReply({
                            content: '❌ No messages found to delete (messages must be less than 14 days old)!'
                        });
                        return;
                    }

                    // Delete messages
                    await interaction.channel.bulkDelete(deletableMessages, true);
                    
                    await interaction.editReply({
                        content: `🗑️ Successfully deleted **${deletableMessages.size}** messages!`
                    });

                    console.log(`${interaction.user.tag} purged ${deletableMessages.size} messages in #${interaction.channel.name}`);
                } catch (error) {
                    console.error('Error purging messages:', error);
                    await interaction.editReply({
                        content: '❌ Failed to delete messages. Make sure they are less than 14 days old!'
                    });
                }
                break;
            }

            case 'nuke': {
                // Check if user has permission
                if (!interaction.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
                    await interaction.reply({
                        content: '❌ You need "Manage Channels" permission to use this command!',
                        ephemeral: true
                    });
                    return;
                }

                // Check if bot has permission
                if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ManageChannels)) {
                    await interaction.reply({
                        content: '❌ I need "Manage Channels" permission to nuke channels!',
                        ephemeral: true
                    });
                    return;
                }

                const channel = interaction.channel;
                const channelName = channel.name;
                const channelPosition = channel.position;
                const channelParent = channel.parent;
                const channelTopic = channel.topic;

                try {
                    // Acknowledge the command first
                    await interaction.reply({
                        content: '💥 **NUKING CHANNEL...** This may take a moment...',
                        ephemeral: true
                    });

                    // Create new channel with same properties
                    const newChannel = await interaction.guild.channels.create({
                        name: channelName,
                        type: channel.type,
                        position: channelPosition,
                        parent: channelParent,
                        topic: channelTopic,
                        permissionOverwrites: channel.permissionOverwrites.cache
                    });

                    // Send nuke message to new channel
                    await newChannel.send({
                        content: `💥 **CHANNEL NUKED!** 💥\n\nAll messages have been deleted by ${interaction.user}\n\n*This channel was recreated to remove all message history*`
                    });

                    // Delete the old channel
                    await channel.delete(`Channel nuked by ${interaction.user.tag}`);

                    console.log(`${interaction.user.tag} nuked channel #${channelName}`);
                } catch (error) {
                    console.error('Error nuking channel:', error);
                    await interaction.editReply({
                        content: '❌ Failed to nuke channel! Make sure I have proper permissions.'
                    });
                }
                break;
            }

            case 'setstatus': {
                const status = interaction.options.getString('status');
                const userId = interaction.user.id;
                const guildId = interaction.guild.id;

                if (!serverStatuses.has(guildId)) {
                    serverStatuses.set(guildId, new Map());
                }

                const guildStatuses = serverStatuses.get(guildId);

                if (!status) {
                    // Remove status
                    guildStatuses.delete(userId);
                    await interaction.reply({
                        content: '✅ Your custom status has been removed!',
                        ephemeral: true
                    });
                } else {
                    // Set status
                    guildStatuses.set(userId, status);
                    await interaction.reply({
                        content: `✅ Your custom status has been set to: **${status}**\n\n*This will appear with your messages in this server*`,
                        ephemeral: true
                    });
                }
                break;
            }

            case 'mystatus': {
                const userId = interaction.user.id;
                const guildId = interaction.guild.id;

                if (!serverStatuses.has(guildId)) {
                    serverStatuses.set(guildId, new Map());
                }

                const guildStatuses = serverStatuses.get(guildId);
                const userStatus = guildStatuses.get(userId);

                if (userStatus) {
                    await interaction.reply({
                        content: `📋 Your current status: **${userStatus}**`,
                        ephemeral: true
                    });
                } else {
                    await interaction.reply({
                        content: '📋 You don\'t have a custom status set. Use `/setstatus` to set one!',
                        ephemeral: true
                    });
                }
                break;
            }

            default:
                await interaction.reply({
                    content: '❌ Unknown command!',
                    ephemeral: true
                });
        }
    } catch (error) {
        console.error('Error handling command:', error);
        
        const errorResponse = {
            content: '❌ An error occurred while processing your command!',
            ephemeral: true
        };
        
        try {
            if (interaction.replied || interaction.deferred) {
                await interaction.followUp(errorResponse);
            } else {
                await interaction.reply(errorResponse);
            }
        } catch (followUpError) {
            console.error('Error sending error response:', followUpError);
        }
    }
});

// Listen for messages to display custom status
client.on('messageCreate', async message => {
    // Ignore bot messages and system messages
    if (message.author.bot || message.system) return;
    
    // Only respond in guilds (servers), not DMs
    if (!message.guild) return;

    const userId = message.author.id;
    const guildId = message.guild.id;

    // Check if user has a custom status
    if (serverStatuses.has(guildId)) {
        const guildStatuses = serverStatuses.get(guildId);
        const userStatus = guildStatuses.get(userId);

        if (userStatus) {
            try {
                // Send the status as a reply to their message
                await message.reply({
                    content: `💬 **${message.author.displayName}'s Status:** ${userStatus}`,
                    allowedMentions: { repliedUser: false } // Don't ping the user
                });
            } catch (error) {
                console.error('Error sending status message:', error);
            }
        }
    }
});

// Error handling
client.on('error', error => {
    console.error('Discord client error:', error);
});

client.on('warn', warn => {
    console.warn('Discord client warning:', warn);
});

process.on('unhandledRejection', error => {
    console.error('Unhandled promise rejection:', error);
});

process.on('uncaughtException', error => {
    console.error('Uncaught exception:', error);
    process.exit(1);
});

// Login to Discord with your client's token
client.login(process.env.DISCORD_TOKEN).catch(error => {
    console.error('❌ Failed to login:', error);
    if (error.code === 'TokenInvalid') {
        console.error('🔑 Invalid bot token! Check your DISCORD_TOKEN in .env file.');
    }
    process.exit(1);
});
