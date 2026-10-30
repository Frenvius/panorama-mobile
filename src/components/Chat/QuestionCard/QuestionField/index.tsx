import type { PromptQuestion } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';

import cardStyles from '~/styles/card.styles';
import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

interface QuestionFieldProps {
  other: string;
  picked: string[];
  question: PromptQuestion;
  onPick: (label: string) => void;
  onOther: (text: string) => void;
}

const QuestionField = ({ other, picked, question, onPick, onOther }: QuestionFieldProps) => (
  <View style={styles.field}>
    {question.header && <Text style={styles.header}>{question.header}</Text>}
    <Text style={styles.question}>{question.question}</Text>
    {question.multiSelect && <Text style={styles.hint}>Pick any that apply</Text>}
    {question.options.map((option) => (
      <Pressable
        key={option.label}
        onPress={() => onPick(option.label)}
        style={[styles.option, picked.includes(option.label) && styles.picked]}
      >
        <Text style={styles.label}>{option.label}</Text>
        {option.description && <Text style={styles.description}>{option.description}</Text>}
      </Pressable>
    ))}
    <TextInput
      multiline
      value={other}
      onChangeText={onOther}
      style={cardStyles.input}
      placeholder="Other answer"
      placeholderTextColor={COLORS.dim}
    />
  </View>
);

export default QuestionField;
