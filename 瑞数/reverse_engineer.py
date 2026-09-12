"""
配置文件逆向专用脚本 - 支持多目标逆向工程
"""

import requests
from lxml import etree
import execjs
import json
import logging
from reverse_config import ReverseConfig
from typing import Dict, Any


class ReverseEngineer:
    """逆向工程执行类"""
    
    def __init__(self, config_file: str = "reverse.config.json"):
        self.config = ReverseConfig(config_file)
        self.logger = logging.getLogger(__name__)
        self.session = requests.Session()
    
    def fetch_page(self, target: Dict[str, Any]) -> str:
        """获取目标页面"""
        url = target['url']
        headers = target.get('headers', {})
        timeout = target.get('timeout', 30)
        
        self.logger.info(f"正在获取: {url}")
        
        try:
            proxy = self.config.get_proxy()
            response = self.session.get(
                url,
                headers=headers,
                timeout=timeout,
                proxies=proxy,
                verify=self.config.config.get('request', {}).get('verifySsl', True)
            )
            response.raise_for_status()
            return response.text
        except requests.RequestException as e:
            self.logger.error(f"获取页面失败: {e}")
            raise
    
    def extract_data(self, html: str, target: Dict[str, Any]) -> Dict[str, Any]:
        """使用XPath提取数据"""
        extractors = target.get('extractors', [])
        extracted = {}
        
        try:
            html_tree = etree.HTML(html)
            
            for extractor in extractors:
                name = extractor.get('name')
                selector = extractor.get('selector')
                
                self.logger.info(f"提取数据: {name}")
                
                if extractor.get('type') == 'xpath':
                    elements = html_tree.xpath(selector)
                    if elements:
                        extracted[name] = elements[0] if len(elements) == 1 else elements
                        self.logger.debug(f"{name}: 成功提取")
                    else:
                        self.logger.warning(f"{name}: 未找到匹配的元素")
            
            return extracted
        except Exception as e:
            self.logger.error(f"数据提取失败: {e}")
            raise
    
    def execute_js(self, target: Dict[str, Any], extracted_data: Dict[str, Any]) -> Dict[str, Any]:
        """执行JavaScript代码"""
        js_file = target.get('jsFile')
        functions = target.get('jsFunction', {})
        extractors = target.get('extractors', [])
        
        if not js_file:
            self.logger.warning("未配置JavaScript文件")
            return {}
        
        try:
            with open(js_file, 'r', encoding='utf-8') as f:
                js_code = f.read()
            
            # 替换占位符
            for extractor in extractors:
                placeholder = extractor.get('placeholder')
                data_name = extractor.get('name')
                
                if placeholder and data_name in extracted_data:
                    value = extracted_data[data_name]
                    # 如果是列表，取第一个
                    if isinstance(value, list):
                        value = value[0]
                    
                    # JSON字符串化
                    if not isinstance(value, str):
                        value = json.dumps(value)
                    else:
                        value = json.dumps(value)
                    
                    js_code = js_code.replace(placeholder, value)
            
            self.logger.info("执行JavaScript代码")
            ctx = execjs.compile(js_code)
            
            results = {}
            for func_key, func_name in functions.items():
                try:
                    result = ctx.call(func_name)
                    results[func_key] = result
                    self.logger.debug(f"函数 {func_name} 执行成功")
                except Exception as e:
                    self.logger.error(f"函数 {func_name} 执行失败: {e}")
            
            return results
        except Exception as e:
            self.logger.error(f"JavaScript执行失败: {e}")
            raise
    
    def process_target(self, target_name: str) -> Dict[str, Any]:
        """处理单个目标"""
        target = self.config.get_target(target_name)
        if not target:
            self.logger.error(f"未找到目标: {target_name}")
            return None
        
        self.logger.info(f"开始处理目标: {target_name}")
        
        try:
            # 1. 获取页面
            html = self.fetch_page(target)
            
            # 2. 提取数据
            extracted_data = self.extract_data(html, target)
            self.logger.info(f"成功提取 {len(extracted_data)} 个数据")
            
            # 3. 执行JS
            js_results = self.execute_js(target, extracted_data)
            
            # 4. 合并结果
            result = {
                'target': target_name,
                'extracted': extracted_data,
                'js_results': js_results
            }
            
            # 5. 保存结果
            if self.config.config.get('output', {}).get('saveToFile', True):
                self.config.save_result(result, target_name)
            
            self.logger.info(f"目标 {target_name} 处理完成")
            return result
        
        except Exception as e:
            self.logger.error(f"目标 {target_name} 处理失败: {e}")
            return None
    
    def process_all(self) -> Dict[str, Any]:
        """处理所有目标"""
        targets = self.config.get_all_targets()
        results = {}
        
        self.logger.info(f"开始处理 {len(targets)} 个目标")
        
        for target in targets:
            target_name = target['name']
            result = self.process_target(target_name)
            if result:
                results[target_name] = result
        
        self.logger.info(f"所有目标处理完成，成功: {len(results)}/{len(targets)}")
        return results


if __name__ == '__main__':
    # 使用示例
    engineer = ReverseEngineer()
    
    # 处理单个目标
    result = engineer.process_target('ouyeel')
    if result:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    
    # 或处理所有目标
    # all_results = engineer.process_all()
