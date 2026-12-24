import 'dotenv/config';
import { App } from '@slack/bolt';

const app = new App({
    token: process.env.SLACK_BOT_TOKEN,
    appToken: process.env.SLACK_APP_TOKEN,
    socketMode: true,
});

app.message(async ({ message, say}) => {
    console.log(message);
    if (message.channel_type !== "im") {
        return;
    }

    await say('hanks for your message :3 It will now show on the website');
})

async function main(): promise<void> {
    await app.start();
    console.log('Bot Is Running')
}