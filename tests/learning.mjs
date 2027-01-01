import assert from 'node:assert/strict';
import { lessons, listReviews, practiceFor } from '../src/alif/learning.js';

export function checkLessons(items) {
  assert.equal(lessons.size,items.length);
  assert.equal(new Set([...lessons.values()].map(x=>x.question)).size,items.length);
  for(const id of [10,11,12,13,15,16,17,18,19,20,21,34,46,49,52,53]) {
    const questions=new Set();
    for(let turn=1;turn<=15;turn++) {
      const problem=practiceFor(id,turn);
      questions.add(problem.question);
      assert.equal(new Set(problem.choices).size,3);
      assert(problem.choices.includes(problem.answer));
      assert(!problem.reason.includes('undefined'));
      assert(problem.choices.every(value=>Number.isInteger(+value) && +value>=0));
      const numbers=problem.question.match(/\d+/g)?.map(Number) || [];
      if(id===20 || id===19 || id===52) assert.equal(+problem.answer,numbers[0]-numbers[1]);
      if(id===21) assert.equal(+problem.answer,numbers[0]-numbers[1]+numbers[2]);
      if(id===49) assert.equal(+problem.answer,numbers[0]*numbers[1]);
      if(id===53) assert.equal(+problem.answer,12/numbers[2]);
    }
    assert(questions.size>1);
  }
  for(const item of items) {
    const lesson=lessons.get(item.id);
    assert(lesson,item.title);
    assert.equal(new Set(lesson.choices).size,3,item.title);
    assert(lesson.example.length>20 && lesson.reason.length>15,item.title);
  }
}

export function answerLesson(id,{find,all,hit,text,getKidsProgress},answer=lessons.get(id).answer) {
  const card=find('.lesson-check');
  assert.equal(card.dataset.lesson,String(id));
  const before=getKidsProgress();
  const buttons=all('.lesson-options button');
  assert.equal(buttons.length,3);
  const right=buttons.find(b=>b.textContent===answer);
  const wrong=buttons.find(b=>b!==right);
  assert(right,text('.lesson-check h4'));
  hit(wrong);
  assert.equal(card.dataset.state,'retry');
  assert.equal(wrong.getAttribute('aria-invalid'),'true');
  assert(text('.lesson-check p').length>20);
  hit(right);
  assert.equal(card.dataset.state,'solved');
  assert(right.classList.contains('lesson-right'));
  assert(wrong.disabled);
  const reason=text('.lesson-check p');
  assert(reason.startsWith('To‘g‘ri!'));
  if(id!==41) assert(reason.endsWith(lessons.get(id).reason));
  hit(right);
  assert.equal(text('.lesson-check p'),reason);
  assert.deepEqual(getKidsProgress(),before);
  assert.equal(listReviews().filter(entry=>entry.id===id).length,id===41?0:1);
}
