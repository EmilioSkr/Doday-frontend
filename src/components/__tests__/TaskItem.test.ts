import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import TaskItem from '../TaskItem.vue'
import type { Task } from '@/types/task'

const task: Task = {
  id: 7,
  title: 'Konzept abgeben',
  dueDate: '2026-11-28',
  priority: 'MUST_DO',
  status: 'open',
}

describe('TaskItem', () => {
  it('zeigt Titel und Priorität als Text', () => {
    const wrapper = mount(TaskItem, { props: { task } })
    expect(wrapper.text()).toContain('Konzept abgeben')
    expect(wrapper.text()).toContain('Muss')
  })

  it('meldet das Abhaken mit der ID', async () => {
    const wrapper = mount(TaskItem, { props: { task } })
    await wrapper.get('button[aria-pressed]').trigger('click')
    expect(wrapper.emitted('toggle')).toEqual([[7]])
  })

  it('zeigt Bearbeiten und Löschen nur, wenn erlaubt', async () => {
    const plain = mount(TaskItem, { props: { task } })
    expect(plain.find('[aria-label$="bearbeiten"]').exists()).toBe(false)
    expect(plain.find('[aria-label$="löschen"]').exists()).toBe(false)

    const full = mount(TaskItem, { props: { task, editable: true, removable: true } })
    expect(full.find('[aria-label="Konzept abgeben bearbeiten"]').exists()).toBe(true)
    await full.get('[aria-label="Konzept abgeben löschen"]').trigger('click')
    expect(full.emitted('remove')).toEqual([[7]])
  })

  it('öffnet das Bearbeiten-Formular mit den aktuellen Werten', async () => {
    const wrapper = mount(TaskItem, { props: { task, editable: true } })
    await wrapper.get('[aria-label="Konzept abgeben bearbeiten"]').trigger('click')
    const input = wrapper.get('input[type="text"]').element as HTMLInputElement
    expect(input.value).toBe('Konzept abgeben')
  })
})
