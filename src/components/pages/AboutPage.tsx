import { Anchor, Container, Group, List, Stack, Text, Title } from '@mantine/core';
import { IconBrandBilibili } from '@tabler/icons-react';

export function AboutPage() {
  return (
    <Container size="md" py="xl">
      <Stack gap="md">
        <Title order={1}>关于</Title>
        <Stack gap="lg">
          <div>
            <Title order={2} size="h3" mb="sm">
              鸣谢
            </Title>
            <Text>特别感谢以下贡献者的支持与帮助：</Text>
            <List mt="sm">
              <List.Item>
                <strong>笑笑</strong> 和 <strong>湖里的河神</strong> 提供了核心数据支持
              </List.Item>
              <List.Item>
                <strong>湖里的河神</strong> 在特殊角色的计算细节方面提供了专业指导
              </List.Item>
              <List.Item>
                <strong>笑笑的计算器</strong> 提供了核心计算公式和算法思路
              </List.Item>
              <List.Item>
                <strong>湖里的河神</strong> 和 <strong>迪恩</strong> 在 UI 设计方面提供了宝贵建议
              </List.Item>
            </List>
          </div>

          <div>
            <Title order={2} size="h3" mb="sm">
              链接
            </Title>
            <Group gap="xs">
              <IconBrandBilibili size={20} />
              <Anchor
                href="https://space.bilibili.com/1511250/"
                target="_blank"
                rel="noopener noreferrer"
              >
                迪恩的 B 站主页
              </Anchor>
            </Group>
          </div>
        </Stack>
      </Stack>
    </Container>
  );
}
