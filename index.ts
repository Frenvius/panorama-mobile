import 'expo-router/entry';

import { registerPushActionTask } from '~/adapter/push/push.task';
import { promptActionService } from '~/usecase/service/promptAction';

registerPushActionTask((open) => promptActionService.answerFromPush(open));
